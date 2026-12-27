import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { recordPatch } from "@/lib/profile";
import { NextResponse } from "next/server";

export async function PATCH(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }
    const parsed = recordPatch.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid record fields" }, { status: 400 });
    }
    const { history, medications, ...fields } = parsed.data;
    const updatedUser = await prisma.user.update({
      where: { email: session.user.id },
      data: {
        ...fields,
        medicalNotes: medications,
        history: history && { deleteMany: {}, create: history },
      },
      select: { email: true },
    });
    return NextResponse.json(updatedUser);
  } catch (error) {
    console.error("[RECORD_PATCH]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
