import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { medicalRecordSchema } from '@/lib/validations';

// Force Re-Build Salt: 772211-v2

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const record = await prisma.medicalRecord.findUnique({
      where: { userId: session.user.id },
      include: { history: true },
    });

    return NextResponse.json(record);
  } catch (error) {
    console.error('Error fetching record:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    const result = medicalRecordSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const { history } = result.data;
    const updatedRecord = await prisma.medicalRecord.update({
      where: { userId: session.user.id },
      data: {
        ...result.data,
        history: history && {
          deleteMany: {},
          create: history,
        },
      },
      include: { history: true },
    });

    return NextResponse.json(updatedRecord);
  } catch (error) {
    console.error('Error updating record:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
