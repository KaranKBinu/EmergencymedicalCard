import type { BloodGroup } from "@prisma/client";
import { z } from "zod";

export const bloodLabels = {
  A_POSITIVE: "A+", A_NEGATIVE: "A-",
  B_POSITIVE: "B+", B_NEGATIVE: "B-",
  AB_POSITIVE: "AB+", AB_NEGATIVE: "AB-",
  O_POSITIVE: "O+", O_NEGATIVE: "O-",
  BOMBAY: "Oh (Bombay)", UNKNOWN: "Unknown",
} satisfies Record<BloodGroup, string>;

const bloodGroup = z.string().transform((value, ctx) => {
  const key = (Object.keys(bloodLabels) as BloodGroup[]).find(
    k => k === value || bloodLabels[k] === value
  );
  if (key) return key;
  ctx.addIssue({ code: "custom", message: "Invalid blood group" });
  return z.NEVER;
});

const privateAttachmentPath = /^\/api\/attachments\/[0-9a-f-]{36}\.(jpg|png|webp|gif|pdf)$/;
const legacyAttachmentUrl = z.url().refine(url => url.startsWith("https://"));
const attachment = z.object({
  name: z.string(),
  url: z.union([z.string().regex(privateAttachmentPath), legacyAttachmentUrl]),
});
const historyEntry = z.object({
  title: z.string(), date: z.string(),
  description: z.string().nullish().transform(value => value ?? ""),
  files: z.array(attachment).default([]),
});

export function readHistory(rows: { title: string; date: string; description: string | null; files: unknown }[]) {
  return rows.map(({ title, date, description, files }) => ({
    title, date, description: description ?? "",
    files: Array.isArray(files) ? files.filter(file => attachment.safeParse(file).success) as z.infer<typeof attachment>[] : [],
  }));
}

const list = z.array(z.string());
const profile = z.object({
  fullName: z.string().trim().min(1),
  bloodGroup,
  gender: z.string().toUpperCase().pipe(z.enum(["MALE", "FEMALE", "OTHER"])),
  emergencyName: z.string().trim().min(1),
  emergencyPhone: z.string().trim().min(1),
  dob: z.union([z.literal(""), z.iso.date()]).optional(),
  address: z.string().optional(),
  height: z.string().optional(),
  weight: z.string().optional(),
  photoUrl: z.string().nullable().optional(),
  allergies: list.optional(),
  medicalConditions: list.optional(),
  currentMedications: list.optional(),
});

export const registration = profile.extend({
  email: z.string().trim().email(),
  password: z.string().min(8),
  medicalNotes: z.string().optional(),
});

export const recordPatch = profile.partial().extend({
  medications: z.string().optional(),
  history: z.array(historyEntry).optional(),
}).refine(data => Object.keys(data).length > 0);

export type DashboardData = {
  fullName: string; bloodGroup: string; emergencyName: string; emergencyPhone: string;
  allergies: string[]; medicalConditions: string[]; currentMedications: string[];
  publicId: string; createdAt: Date; history: ReturnType<typeof readHistory>;
  gender?: string; dob?: string; address?: string; height?: string; weight?: string;
  medications?: string; photoUrl?: string;
};
