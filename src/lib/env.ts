export type RawEnv = {
  VITE_ADMIN_UID?: string;
  VITE_CLOUDBASE_ENV?: string;
  VITE_CLOUDBASE_BUCKET?: string;
};

export type AppEnv = {
  adminUid: string;
  cloudbaseEnvId: string;
  avatarBucket: string;
};

function readRequiredEnvValue(value: string | undefined, name: string) {
  const trimmedValue = value?.trim();

  if (!trimmedValue) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return trimmedValue;
}

function readAvatarBucket(value: string | undefined) {
  return readRequiredEnvValue(value, "VITE_CLOUDBASE_BUCKET");
}

export function readEnv(rawEnv: RawEnv): AppEnv {
  return {
    adminUid: readRequiredEnvValue(rawEnv.VITE_ADMIN_UID, "VITE_ADMIN_UID"),
    cloudbaseEnvId: readRequiredEnvValue(
      rawEnv.VITE_CLOUDBASE_ENV,
      "VITE_CLOUDBASE_ENV",
    ),
    avatarBucket: readAvatarBucket(rawEnv.VITE_CLOUDBASE_BUCKET),
  };
}
