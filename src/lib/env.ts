export type RawEnv = {
  VITE_ADMIN_USERNAME?: string;
  VITE_CLOUDBASE_BUCKET?: string;
  VITE_CLOUDBASE_ENV?: string;
  VITE_LEANCLOUD_APP_ID?: string;
  VITE_LEANCLOUD_APP_KEY?: string;
  VITE_LEANCLOUD_SERVER_URL?: string;
};

export type AppEnv = {
  adminUsername: string;
  leancloudAppId: string;
  leancloudAppKey: string;
  leancloudServerUrl: string;
};

function isPlaceholderValue(value: string) {
  const normalizedValue = value.trim().toLowerCase();

  return (
    normalizedValue.includes("replace-with-your-") ||
    normalizedValue.includes("your-leancloud")
  );
}

function readRequiredEnvValue(value: string | undefined, name: string) {
  const trimmedValue = value?.trim();

  if (!trimmedValue) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  if (isPlaceholderValue(trimmedValue)) {
    throw new Error(`Environment variable is still using a placeholder value: ${name}`);
  }

  return trimmedValue;
}

export function readEnv(rawEnv: RawEnv): AppEnv {
  return {
    adminUsername: readRequiredEnvValue(
      rawEnv.VITE_ADMIN_USERNAME,
      "VITE_ADMIN_USERNAME",
    ),
    leancloudAppId: readRequiredEnvValue(
      rawEnv.VITE_LEANCLOUD_APP_ID,
      "VITE_LEANCLOUD_APP_ID",
    ),
    leancloudAppKey: readRequiredEnvValue(
      rawEnv.VITE_LEANCLOUD_APP_KEY,
      "VITE_LEANCLOUD_APP_KEY",
    ),
    leancloudServerUrl: readRequiredEnvValue(
      rawEnv.VITE_LEANCLOUD_SERVER_URL,
      "VITE_LEANCLOUD_SERVER_URL",
    ),
  };
}
