import { prisma } from "@/lib/prisma";
import { readHistory } from "@/lib/profile";

const attachmentId = /^[0-9a-f-]{36}\.(jpg|png|webp|gif|pdf)$/;

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = new URL(request.url).searchParams.get("profile");
  if (!profile || !attachmentId.test(id)) return new Response(null, { status: 404 });

  const user = await prisma.user.findUnique({
    where: { email: profile },
    select: { history: { select: { title: true, date: true, description: true, files: true } } },
  });
  if (!user) return new Response(null, { status: 404 });

  const privateUrl = `/api/attachments/${id}`;
  const isAttached = readHistory(user.history).some(entry =>
    entry.files.some(file => file.url === privateUrl)
  );
  if (!isAttached) return new Response(null, { status: 404 });

  const file = await prisma.medicalAttachment.findUnique({
    where: { id, ownerEmail: profile },
    select: { content: true, contentType: true },
  });
  if (!file) return new Response(null, { status: 404 });

  return new Response(new Uint8Array(file.content), {
    headers: {
      "Content-Type": file.contentType,
      "Content-Disposition": "inline",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}
