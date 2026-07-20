export type S3StorageConfig = {
  bucket: string;
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
  endpoint: string;
  forcePathStyle: boolean;
};

function missing(vars: string[]): never {
  throw new Error(
    `[storage] STORAGE_PROVIDER=s3 requires: ${vars.join(", ")}`,
  );
}

/** Fail fast when S3 is selected — never silently fall back to local. */
export function loadS3StorageConfig(): S3StorageConfig {
  const bucket = process.env.S3_BUCKET?.trim();
  const region = process.env.S3_REGION?.trim();
  const accessKeyId = process.env.S3_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY?.trim();
  const endpoint = process.env.S3_ENDPOINT?.trim();
  const forcePathStyle = process.env.S3_FORCE_PATH_STYLE === "true";

  const absent: string[] = [];
  if (!bucket) absent.push("S3_BUCKET");
  if (!region) absent.push("S3_REGION");
  if (!accessKeyId) absent.push("S3_ACCESS_KEY_ID");
  if (!secretAccessKey) absent.push("S3_SECRET_ACCESS_KEY");
  if (!endpoint) absent.push("S3_ENDPOINT");
  if (absent.length > 0) missing(absent);

  return {
    bucket: bucket!,
    region: region!,
    accessKeyId: accessKeyId!,
    secretAccessKey: secretAccessKey!,
    endpoint: endpoint!,
    forcePathStyle,
  };
}
