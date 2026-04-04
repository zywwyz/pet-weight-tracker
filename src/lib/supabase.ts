import { createClient } from "@supabase/supabase-js";

import { readEnv, type RawEnv } from "./env";

let cachedEnv: ReturnType<typeof readEnv> | null = null;
let cachedSupabaseClient: ReturnType<typeof createClient<any>> | null = null;

export type UploadedPetAvatar = {
  path: string;
  publicUrl: string;
};

function getEnv() {
  cachedEnv ??= readEnv(import.meta.env as RawEnv);

  return cachedEnv;
}

function buildAvatarPath(fileName: string) {
  const trimmedFileName = fileName.trim();
  const dotIndex = trimmedFileName.lastIndexOf(".");
  const baseName =
    dotIndex > 0 ? trimmedFileName.slice(0, dotIndex) : trimmedFileName || "avatar";
  const extension = dotIndex > 0 ? trimmedFileName.slice(dotIndex + 1).toLowerCase() : "bin";
  const normalizedBaseName =
    baseName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") ||
    "avatar";

  return `${crypto.randomUUID()}-${normalizedBaseName}.${extension}`;
}

export function getSupabaseClient() {
  if (cachedSupabaseClient == null) {
    const env = getEnv();

    cachedSupabaseClient = createClient<any>(env.supabaseUrl, env.supabaseAnonKey);
  }

  return cachedSupabaseClient;
}

export function getAvatarBucket() {
  return getEnv().avatarBucket;
}

export async function uploadPetAvatar(file: File): Promise<UploadedPetAvatar> {
  const path = buildAvatarPath(file.name);
  const supabase = getSupabaseClient();
  const bucket = getAvatarBucket();
  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    upsert: false,
  });

  if (error) {
    throw error;
  }

  return {
    path,
    publicUrl: supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl,
  };
}

export async function removePetAvatar(path: string) {
  const supabase = getSupabaseClient();
  const bucket = getAvatarBucket();
  const { error } = await supabase.storage.from(bucket).remove([path]);

  if (error) {
    throw error;
  }
}
