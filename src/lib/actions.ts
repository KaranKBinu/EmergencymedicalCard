"use server";

import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { registration } from "@/lib/profile";
import { Prisma } from "@prisma/client";

export async function registerUser(formData: unknown) {
  const result = registration.safeParse(formData);
  if (!result.success) {
    return { error: "Please check the field: " + result.error.issues[0].path.join(".") };
  }
  const { password, ...profile } = result.data;
  try {
    await prisma.user.create({
      data: { ...profile, password: await bcrypt.hash(password, 10) },
    });
    return { success: true };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: "User already exists" };
    }
    console.error("Registration error:", error);
    return { error: "Failed to create account" };
  }
}

export async function checkEmailExists(email: string) {
  try {
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });
    return { exists: !!existingUser };
  } catch (error) {
    console.error("Error checking email:", error);
    return { error: "Failed to check email" };
  }
}
