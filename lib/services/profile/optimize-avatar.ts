import {
  AVATAR_MAX_BYTES,
  AVATAR_MAX_INPUT_BYTES,
  AVATAR_OUTPUT_MIME,
  AVATAR_OUTPUT_EXT,
  type AvatarMime,
} from "@/lib/validations/profile";
import { ProfileServiceError } from "@/lib/services/profile/errors";

export type OptimizedAvatar = {
  bytes: Buffer;
  mime: typeof AVATAR_OUTPUT_MIME;
  ext: typeof AVATAR_OUTPUT_EXT;
  width: number;
  height: number;
};

const ALLOWED_INPUT: readonly string[] = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export function sniffImageMime(bytes: Buffer): AvatarMime | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return "image/png";
  }
  if (
    bytes.length >= 12 &&
    bytes.toString("ascii", 0, 4) === "RIFF" &&
    bytes.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
}

/**
 * Validate + normalize avatar: center-crop square, max 512px, WebP q=80.
 */
export async function optimizeAvatarImage(input: {
  bytes: Buffer;
  mimeType?: string | null;
}): Promise<OptimizedAvatar> {
  if (!input.bytes.length) {
    throw new ProfileServiceError("Empty file", "VALIDATION");
  }
  if (input.bytes.length > AVATAR_MAX_INPUT_BYTES) {
    throw new ProfileServiceError("File too large", "VALIDATION");
  }

  const sniffed = sniffImageMime(input.bytes);
  const declared = input.mimeType?.split(";")[0]?.trim().toLowerCase() ?? "";
  if (!sniffed && !ALLOWED_INPUT.includes(declared)) {
    throw new ProfileServiceError("Unsupported image type", "VALIDATION");
  }
  if (declared && sniffed && declared !== sniffed && ALLOWED_INPUT.includes(declared)) {
    // Prefer sniff; ignore mismatch only when declared not in allowlist above
  }
  if (declared && ALLOWED_INPUT.includes(declared) && sniffed && declared !== sniffed) {
    throw new ProfileServiceError("MIME mismatch", "VALIDATION");
  }

  try {
    // Dynamic import keeps native sharp out of route page-data collection.
    const { default: sharp } = await import("sharp");
    const pipeline = sharp(input.bytes, { failOn: "error" })
      .rotate()
      .resize(512, 512, {
        fit: "cover",
        position: "centre",
        withoutEnlargement: false,
      })
      .webp({ quality: 80, effort: 4 });

    const { data, info } = await pipeline.toBuffer({ resolveWithObject: true });
    if (data.length > AVATAR_MAX_BYTES) {
      const tighter = await sharp(data)
        .webp({ quality: 65, effort: 4 })
        .toBuffer({ resolveWithObject: true });
      return {
        bytes: tighter.data,
        mime: AVATAR_OUTPUT_MIME,
        ext: AVATAR_OUTPUT_EXT,
        width: tighter.info.width ?? 512,
        height: tighter.info.height ?? 512,
      };
    }
    return {
      bytes: data,
      mime: AVATAR_OUTPUT_MIME,
      ext: AVATAR_OUTPUT_EXT,
      width: info.width ?? 512,
      height: info.height ?? 512,
    };
  } catch (error) {
    if (error instanceof ProfileServiceError) throw error;
    throw new ProfileServiceError("Invalid image", "VALIDATION");
  }
}
