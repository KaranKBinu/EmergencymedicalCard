import { put } from "@vercel/blob";
import { NextResponse } from "next/server";
import sharp from "sharp";
import { readUpload } from "@/lib/attachment-files";

export async function POST(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const filename = searchParams.get("filename");

    if (!filename) {
      return new NextResponse("Filename is required", { status: 400 });
    }

    const bytes = await readUpload(req.body, 3 * 1024 * 1024);
    if (!bytes) return new NextResponse("Choose a photo smaller than 3 MB.", { status: 413 });

    // Publish a re-encoded photo with a random filename and no source metadata.
    const photo = await sharp(bytes, { limitInputPixels: 20_000_000 })
      .rotate().resize({ width: 1200, height: 1200, fit: "inside", withoutEnlargement: true })
      .jpeg().toBuffer().catch(() => null);
    if (!photo) return new NextResponse("Choose a valid image.", { status: 415 });

    const blob = await put(`photos/${crypto.randomUUID()}.jpg`, photo, {
      access: "public", contentType: "image/jpeg",
    });

    return NextResponse.json(blob);
  } catch (error) {
    console.error("[UPLOAD_POST]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
