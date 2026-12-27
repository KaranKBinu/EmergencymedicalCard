import { fileExtension } from "@/lib/attachment-files";

export async function POST(request: Request) {
  // An inline file is saved with the note and covered by the note lock.
  const input = await request.formData().catch(() => null);
  const file = input?.get("file");
  if (!(file instanceof File)) return Response.json({ error: "Choose a file." }, { status: 400 });
  if (!fileExtension(file.type)) return Response.json({ error: "Choose a PDF or a supported image." }, { status: 415 });
  if (!file.size || file.size > 512 * 1024) {
    return Response.json({ error: "Choose a file no larger than 512 KB." }, { status: 413 });
  }

  return Response.json({
    id: crypto.randomUUID(),
    name: file.name,
    url: "data:" + file.type + ";base64," + Buffer.from(await file.arrayBuffer()).toString("base64"),
    size: file.size,
    type: file.type,
    uploadedAt: new Date().toISOString(),
  }, { headers: { "Cache-Control": "private, no-store" } });
}
