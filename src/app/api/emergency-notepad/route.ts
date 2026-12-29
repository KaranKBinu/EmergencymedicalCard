import { NextResponse } from "next/server";
import { put, head, BlobNotFoundError } from "@vercel/blob";
import { createCipheriv, createDecipheriv, randomBytes, scrypt } from "node:crypto";
import { promisify } from "node:util";
import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const deriveKey = promisify(scrypt);
const directory = path.join(os.tmpdir(), "emergency-notepad-store");
const cloud = Boolean(process.env.BLOB_READ_WRITE_TOKEN);
const database = Boolean(process.env.DATABASE_URL);
const id = z.string().regex(/^[a-zA-Z0-9_-]{1,64}$/);
const payload = z.object({
  noteId: id,
  content: z.string(),
  attachments: z.array(z.object({
    id: z.string(), name: z.string(), url: z.string(),
    size: z.number(), type: z.string(), uploadedAt: z.string(),
  })),
});
const request = payload.extend({
  password: z.string().optional().nullable(),
  currentPassword: z.string().optional(),
  isLocked: z.boolean(),
});
const saved = payload.extend({ updatedAt: z.string(), password: z.string().nullish(), isLocked: z.boolean() });
const envelope = z.object({
  noteId: id, updatedAt: z.string(), salt: z.string(), iv: z.string(), tag: z.string(), ciphertext: z.string(),
});
type Stored = z.infer<typeof saved> | z.infer<typeof envelope>;
const response = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

let schemaReady: Promise<unknown> | undefined;
async function ensureDatabase() {
  schemaReady ??= prisma.$executeRaw`
    CREATE TABLE IF NOT EXISTS "EmergencyNote" (
      "noteId" VARCHAR(64) NOT NULL PRIMARY KEY,
      "payload" JSONB NOT NULL,
      "updatedAt" TIMESTAMP(3) NOT NULL
    )
  `.catch(error => {
    schemaReady = undefined;
    throw error;
  });
  await schemaReady;
}

async function read(noteId: string): Promise<{ note: Stored | null; etag?: string }> {
  if (database) {
    await ensureDatabase();
    const row = await prisma.emergencyNote.findUnique({ where: { noteId } });
    if (row) return { note: z.union([envelope, saved]).parse(row.payload) };
  }

  let raw: unknown;
  let etag: string | undefined;
  if (cloud) {
    const blob = await head(`emergency-notepad-${noteId}.json`).catch(error => {
      if (error instanceof BlobNotFoundError) return null;
      throw error;
    });
    if (!blob) return { note: null };
    etag = blob.etag;
    const result = await fetch(`${blob.url}?v=${encodeURIComponent(etag)}`, { cache: "no-store" });
    if (!result.ok) throw new Error("Could not read the current note version");
    raw = await result.json();
  } else {
    try {
      raw = JSON.parse(await fs.readFile(path.join(directory, `note-${noteId}.json`), "utf8"));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return { note: null };
      throw error;
    }
  }
  const note = z.union([envelope, saved]).parse(raw);
  if (note.noteId !== noteId) throw new Error("Note ID mismatch");
  if (database) {
    try {
      await prisma.emergencyNote.create({
        data: { noteId, payload: JSON.parse(JSON.stringify(note)), updatedAt: new Date() },
      });
    } catch (error) {
      if (!(error && typeof error === "object" && "code" in error && error.code === "P2002")) throw error;
      const current = await prisma.emergencyNote.findUniqueOrThrow({ where: { noteId } });
      return { note: z.union([envelope, saved]).parse(current.payload) };
    }
  }
  return { note, etag };
}

async function lock(note: z.infer<typeof saved>, password: string) {
  const salt = randomBytes(16);
  const iv = randomBytes(12);
  const key = await deriveKey(password, salt, 32) as Buffer;
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  cipher.setAAD(Buffer.from(note.noteId));
  const ciphertext = Buffer.concat([cipher.update(JSON.stringify(note)), cipher.final()]);
  return {
    noteId: note.noteId, updatedAt: note.updatedAt,
    salt: salt.toString("base64"), iv: iv.toString("base64"),
    tag: cipher.getAuthTag().toString("base64"), ciphertext: ciphertext.toString("base64"),
  };
}

async function unlock(note: Stored, password: string) {
  // Legacy notes are upgraded on their next successful save.
  if (!("ciphertext" in note)) return !note.isLocked || (password && password === note.password) ? note : null;
  if (!password) return null;
  const key = await deriveKey(password, Buffer.from(note.salt, "base64"), 32) as Buffer;
  const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(note.iv, "base64"));
  decipher.setAAD(Buffer.from(note.noteId));
  decipher.setAuthTag(Buffer.from(note.tag, "base64"));
  try {
    const bytes = Buffer.concat([decipher.update(Buffer.from(note.ciphertext, "base64")), decipher.final()]);
    return saved.parse(JSON.parse(bytes.toString("utf8")));
  } catch {
    return null;
  }
}

export async function GET(req: Request) {
  const parsed = id.safeParse(new URL(req.url).searchParams.get("noteId"));
  if (!parsed.success) return response({ error: "Invalid note ID" }, 400);
  const noteId = parsed.data;
  try {
    const { note } = await read(noteId);
    const data = note && await unlock(note, decodeURIComponent(req.headers.get("X-Note-Password") || ""));
    const isLocked = !!note && ("ciphertext" in note || note.isLocked);
    return response({
      noteId, isLocked, hasPassword: isLocked, unlocked: !isLocked || !!data,
      content: data?.content ?? "", attachments: data?.attachments ?? [], updatedAt: note?.updatedAt,
    });
  } catch (error) {
    console.error("[EMERGENCY_NOTEPAD_GET]", error);
    return response({ error: "Failed to read note" }, 503);
  }
}

export async function POST(req: Request) {
  const parsed = request.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return response({ error: "Invalid note" }, 400);
  const { password, currentPassword, ...fields } = parsed.data;
  if (fields.isLocked && !password) return response({ error: "Password required" }, 400);
  const { noteId, isLocked } = fields;
  if (Buffer.byteLength(JSON.stringify(fields), "utf8") > 3 * 1024 * 1024) {
    return response({ error: "Note is too large. Remove an attachment and try again." }, 413);
  }
  try {
    const { note, etag } = await read(noteId);
    if (note && !await unlock(note, currentPassword ?? password ?? "")) {
      return response({ error: "Incorrect password" }, 403);
    }
    const updatedAt = new Date().toISOString();
    const data = { ...fields, updatedAt };
    const raw = JSON.stringify(isLocked && password ? await lock(data, password) : data);
    if (database) {
      await prisma.emergencyNote.upsert({
        where: { noteId },
        create: { noteId, payload: JSON.parse(raw), updatedAt: new Date() },
        update: { payload: JSON.parse(raw) },
      });
    } else if (cloud) {
      await put(`emergency-notepad-${noteId}.json`, raw, {
        access: "public", addRandomSuffix: false, allowOverwrite: !!note, ifMatch: etag,
      });
    } else {
      if (process.env.VERCEL) return response({ error: "Cloud storage unavailable" }, 503);
      await fs.mkdir(directory, { recursive: true });
      const target = path.join(directory, `note-${noteId}.json`);
      const temp = target + "." + randomBytes(12).toString("hex");
      await fs.writeFile(temp, raw, { mode: 0o600 });
      await fs.rename(temp, target);
    }
    return response({ noteId, isLocked, hasPassword: isLocked, updatedAt, syncedToCloud: database || cloud });
  } catch (error) {
    console.error("[EMERGENCY_NOTEPAD_POST]", error);
    return response({ error: "Failed to save note" }, 503);
  }
}
