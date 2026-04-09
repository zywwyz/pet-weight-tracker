export type RawEnv = {
  VITE_SUPABASE_ANON_KEY?: string;
  VITE_SUPABASE_BUCKET?: string;
  VITE_SUPABASE_URL?: string;
};

export type AppEnv = {
  avatarBucket: string;
  supabaseAnonKey: string;
  supabaseUrl: string;
};

function isPlaceholderValue(value: string) {
  const normalizedValue = value.trim().toLowerCase();

  return (
    normalizedValue.includes("replace-with-your-") ||
    normalizedValue.includes("your-supabase")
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
    avatarBucket: readRequiredEnvValue(
      rawEnv.VITE_SUPABASE_BUCKET,
      "VITE_SUPABASE_BUCKET",
    ),
    supabaseAnonKey: readRequiredEnvValue(
      rawEnv.VITE_SUPABASE_ANON_KEY,
      "VITE_SUPABASE_ANON_KEY",
    ),
    supabaseUrl: readRequiredEnvValue(
      rawEnv.VITE_SUPABASE_URL,
      "VITE_SUPABASE_URL",
    ),
  };
}
