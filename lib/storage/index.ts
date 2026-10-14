import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

export interface UploadResult {
  url: string;
  filename: string;
  sizeBytes: number;
  mimeType: string;
  storageKey?: string;
}

const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "video/mp4",
  "video/quicktime",
];

const MAX_IMAGE_SIZE = 15 * 1024 * 1024; // 15MB
const MAX_VIDEO_SIZE = 50 * 1024 * 1024; // 50MB

export async function uploadFile(
  buffer: Buffer,
  originalFilename: string,
  mimeType: string
): Promise<UploadResult> {
  if (!ALLOWED_MIME_TYPES.includes(mimeType)) {
    throw new Error(`Unsupported file type: ${mimeType}. Supported formats: JPG, PNG, WEBP, GIF, MP4, MOV.`);
  }

  const isVideo = mimeType.startsWith("video/");
  const maxSize = isVideo ? MAX_VIDEO_SIZE : MAX_IMAGE_SIZE;
  if (buffer.length > maxSize) {
    throw new Error(`File exceeds maximum size of ${maxSize / (1024 * 1024)}MB`);
  }

  const ext = path.extname(originalFilename) || (isVideo ? ".mp4" : ".jpg");
  const randomId = crypto.randomBytes(16).toString("hex");
  const uniqueFilename = `${Date.now()}-${randomId}${ext}`;

  // Local storage provider
  if (process.env.STORAGE_PROVIDER !== "s3") {
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadDir, { recursive: true });
    const filePath = path.join(uploadDir, uniqueFilename);
    await fs.writeFile(filePath, buffer);

    return {
      url: `/uploads/${uniqueFilename}`,
      filename: uniqueFilename,
      sizeBytes: buffer.length,
      mimeType,
      storageKey: filePath,
    };
  }

  // S3 provider placeholder/adapter
  return {
    url: `https://${process.env.STORAGE_BUCKET}.s3.${process.env.STORAGE_REGION}.amazonaws.com/uploads/${uniqueFilename}`,
    filename: uniqueFilename,
    sizeBytes: buffer.length,
    mimeType,
    storageKey: `uploads/${uniqueFilename}`,
  };
}

export async function deleteFile(storageKey?: string, url?: string): Promise<boolean> {
  if (!storageKey && !url) return false;
  try {
    if (process.env.STORAGE_PROVIDER !== "s3") {
      const filename = storageKey ? path.basename(storageKey) : path.basename(url || "");
      const filePath = path.join(process.cwd(), "public", "uploads", filename);
      await fs.unlink(filePath);
      return true;
    }
    // S3 delete call when configured
    return true;
  } catch (err) {
    console.warn("File deletion skipped or file not found:", err);
    return false;
  }
}
