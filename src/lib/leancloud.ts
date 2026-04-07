import AV from "leancloud-storage";

import { readEnv, type RawEnv } from "./env";

let cachedEnv: ReturnType<typeof readEnv> | null = null;
let initialized = false;

export type LeancloudUserSnapshot = {
  id: string | null;
  username: string | null;
};

function getEnv() {
  cachedEnv ??= readEnv(import.meta.env as RawEnv);

  return cachedEnv;
}

function ensureLeancloudInitialized() {
  if (initialized) {
    return;
  }

  const env = getEnv();

  AV.init({
    appId: env.leancloudAppId,
    appKey: env.leancloudAppKey,
    serverURL: env.leancloudServerUrl,
  });
  initialized = true;
}

export function getLeancloud() {
  ensureLeancloudInitialized();

  return AV;
}

export async function getCurrentLeancloudUserSnapshot(): Promise<LeancloudUserSnapshot> {
  ensureLeancloudInitialized();

  const currentUser = await AV.User.currentAsync();

  return {
    id: currentUser?.id ?? null,
    username: currentUser?.getUsername() ?? null,
  };
}

export async function getCurrentLeancloudUser() {
  ensureLeancloudInitialized();

  return await AV.User.currentAsync();
}

export async function signInWithAdminPassword(password: string) {
  ensureLeancloudInitialized();
  const { adminUsername } = getEnv();

  return await AV.User.logIn(adminUsername, password);
}

export async function signOutLeancloudUser() {
  ensureLeancloudInitialized();

  await AV.User.logOut();
}

export async function readPetAvatarAsDataUrl(file: File) {
  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();

    reader.addEventListener("load", () => {
      if (typeof reader.result === "string" && reader.result.trim() !== "") {
        resolve(reader.result);
        return;
      }

      reject(new Error("头像读取成功后未返回可用内容。"));
    });
    reader.addEventListener("error", () => {
      reject(reader.error ?? new Error("暂时无法读取这张头像图片。"));
    });

    reader.readAsDataURL(file);
  });
}
