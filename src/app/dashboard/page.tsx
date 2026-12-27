import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import DashboardClient from "@/components/DashboardClient";

import { bloodLabels, readHistory } from "@/lib/profile";

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user?.id || !session.user.id.includes('@')) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.id },
    include: {
      history: {
        orderBy: {
          createdAt: 'desc'
        }
      }
    }
  });

  if (!user) {
    redirect("/login");
  }

  const userData = {
    fullName: user.fullName,
    bloodGroup: bloodLabels[user.bloodGroup] || user.bloodGroup,
    emergencyPhone: user.emergencyPhone,
    emergencyName: user.emergencyName,
    allergies: user.allergies,
    medicalConditions: user.medicalConditions,
    currentMedications: user.currentMedications,
    photoUrl: user.photoUrl || undefined,
    medications: user.medicalNotes || undefined, // Map medicalNotes back to medications for UI
    height: user.height || undefined,
    weight: user.weight || undefined,
    dob: user.dob || undefined,
    address: user.address || undefined,
    gender: user.gender || undefined,
    createdAt: user.createdAt,
    history: readHistory(user.history),
    publicId: user.email // Using email as the public ID
  };

  return <DashboardClient initialData={userData} />;
}
