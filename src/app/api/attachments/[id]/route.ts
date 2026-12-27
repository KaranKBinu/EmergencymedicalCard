import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const email = (await auth())?.user?.id;
  if (!email) return new Response(null, { status: 401 });
  const { id } = await params;
  const file = await prisma.medicalAttachment.findUnique({
    where: { id, ownerEmail: email },
    select: { content: true, contentType: true },
  });
  if (!file) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(file.content), {
    headers: {
      "Content-Type": file.contentType,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}
