import { randomUUID } from "node:crypto";
import { auth } from "@/lib/auth";
import { fileExtension, readUpload } from "@/lib/attachment-files";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const email = (await auth())?.user?.id;
  if (!email) return new Response(null, { status: 401 });

  const contentType = request.headers.get("Content-Type") ?? "";
  const extension = fileExtension(contentType);
  if (!extension) return new Response("Choose a PDF or a supported image.", { status: 415 });

  const content = await readUpload(request.body, 3 * 1024 * 1024);
  if (!content) return new Response("Choose a file smaller than 3 MB.", { status: 413 });

  const id = randomUUID() + "." + extension;
  await prisma.medicalAttachment.create({ data: { id, ownerEmail: email, contentType, content } });
  return Response.json({ url: "/api/attachments/" + id }, { status: 201 });
}
