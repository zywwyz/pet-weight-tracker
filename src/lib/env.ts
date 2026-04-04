export type RawEnv = {
  VITE_SUPABASE_URL?: string;
  VITE_SUPABASE_ANON_KEY?: string;
  VITE_SUPABASE_BUCKET?: string;
};

export const SUPABASE_AVATAR_BUCKET = "pet-avatars" as const;

export type AppEnv = {
  supabaseUrl: string;
  supabaseAnonKey: string;
  avatarBucket: typeof SUPABASE_AVATAR_BUCKET;
};

function readRequiredEnvValue(value: string | undefined, name: string) {
  const trimmedValue = value?.trim();

  if (!trimmedValue) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return trimmedValue;
}

function readAvatarBucket(value: string | undefined) {
  const bucket = readRequiredEnvValue(value, "VITE_SUPABASE_BUCKET");

  if (bucket !== SUPABASE_AVATAR_BUCKET) {
    throw new Error(
      `VITE_SUPABASE_BUCKET must be exactly "${SUPABASE_AVATAR_BUCKET}".`,
    );
  }

  return SUPABASE_AVATAR_BUCKET;
}

export function readEnv(rawEnv: RawEnv): AppEnv {
  return {
    supabaseUrl: readRequiredEnvValue(rawEnv.VITE_SUPABASE_URL, "VITE_SUPABASE_URL"),
    supabaseAnonKey: readRequiredEnvValue(
      rawEnv.VITE_SUPABASE_ANON_KEY,
      "VITE_SUPABASE_ANON_KEY",
    ),
    avatarBucket: readAvatarBucket(rawEnv.VITE_SUPABASE_BUCKET),
  };
}
