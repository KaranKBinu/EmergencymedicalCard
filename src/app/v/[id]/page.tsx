import { prisma } from "@/lib/prisma";
import PublicEmergencyProfile from "@/components/PublicEmergencyProfile";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";

import { bloodLabels, readHistory } from "@/lib/profile";

export default async function PublicViewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  const isLoggedIn = !!session?.user;
  let email: string;
  try {
    email = decodeURIComponent(id);
  } catch {
    notFound();
  }

  const user = await prisma.user.findUnique({
    where: { email },
    include: {
      history: {
        orderBy: {
          createdAt: 'desc'
        }
      }
    }
  });

  if (!user) {
    notFound();
  }

  const medicalData = {
    fullName: user.fullName,
    photoUrl: user.photoUrl || undefined,
    bloodGroup: bloodLabels[user.bloodGroup] || user.bloodGroup,
    emergencyName: user.emergencyName,
    emergencyPhone: user.emergencyPhone,
    medicalConditions: user.medicalConditions,
    allergies: user.allergies,
    currentMedications: user.currentMedications,
    medications: user.medicalNotes || undefined, // Map medicalNotes to medications for the component
    address: user.address || undefined,
    dob: user.dob || undefined,
    gender: user.gender || undefined,
    history: readHistory(user.history).map(({ title, date, description, files }) => ({
      title, date, description,
      files: files.map(file => ({
        ...file,
        url: file.url.startsWith("/api/attachments/")
          ? `/api/public-attachments/${file.url.split("/").at(-1)}?profile=${encodeURIComponent(user.email)}`
          : file.url,
      })),
    })),
  };

  return <PublicEmergencyProfile data={medicalData} isLoggedIn={isLoggedIn} />;
}
