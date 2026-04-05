import cloudbase from "@cloudbase/js-sdk";

import { readEnv, type RawEnv } from "./env";

let cachedEnv: ReturnType<typeof readEnv> | null = null;
let cachedCloudbaseApp: ReturnType<typeof cloudbase.init> | null = null;
let anonymousSignInPromise: Promise<void> | null = null;

export type CloudbaseUserSnapshot = {
  uid: string | null;
};

export type CloudbaseVerificationInfo = {
  verification_id: string;
  is_user: boolean;
};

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

  return `pet-avatars/${crypto.randomUUID()}-${normalizedBaseName}.${extension}`;
}

export function getCloudbaseApp() {
  if (cachedCloudbaseApp == null) {
    const env = getEnv();

    cachedCloudbaseApp = cloudbase.init({
      env: env.cloudbaseEnvId,
    });
  }

  return cachedCloudbaseApp;
}

export function getAvatarBucket() {
  return getEnv().avatarBucket;
}

async function ensureCloudbaseReadSessionInternal() {
  if (getCloudbaseApp().auth.currentUser != null) {
    return;
  }

  anonymousSignInPromise ??= getCloudbaseApp()
    .auth({
      persistence: "local",
    })
    .signInAnonymously({})
    .then(() => undefined)
    .finally(() => {
      anonymousSignInPromise = null;
    });

  await anonymousSignInPromise;
}

export async function ensureCloudbaseAnonymousSession() {
  await ensureCloudbaseReadSessionInternal();
}

export async function ensureCloudbaseReadSession() {
  await ensureCloudbaseReadSessionInternal();
}

export async function getCurrentCloudbaseUserUid() {
  const user = await getCloudbaseApp().auth.getCurrentUser();

  return user?.uid ?? null;
}

export async function requestPhoneVerification(
  phoneNumber: string,
): Promise<CloudbaseVerificationInfo> {
  const verificationInfo = await getCloudbaseApp().auth.getVerification({
    phone_number: phoneNumber,
  });

  if (verificationInfo.verification_id == null) {
    throw new Error("CloudBase 未返回验证码验证信息。");
  }

  return {
    verification_id: verificationInfo.verification_id,
    is_user: verificationInfo.is_user ?? false,
  };
}

export async function signInWithPhoneCode(
  phoneNumber: string,
  verificationCode: string,
  verificationInfo: CloudbaseVerificationInfo,
) {
  return getCloudbaseApp().auth.signInWithSms({
    phoneNum: phoneNumber,
    verificationCode,
    verificationInfo,
  });
}

export async function signOutCloudbaseUser() {
  await getCloudbaseApp().auth.signOut();
}

function getStorage() {
  return getCloudbaseApp().storage.from(getAvatarBucket());
}

export async function uploadPetAvatar(file: File): Promise<UploadedPetAvatar> {
  await ensureCloudbaseReadSessionInternal();

  const path = buildAvatarPath(file.name);
  const uploadResult = await getStorage().upload(path, file);

  if (uploadResult.error) {
    throw uploadResult.error;
  }

  const publicUrlResult = await getStorage().getPublicUrl(path);

  if ("error" in publicUrlResult && publicUrlResult.error) {
    throw publicUrlResult.error;
  }

  if (publicUrlResult.data == null) {
    throw new Error("头像上传成功后未返回可访问地址。");
  }

  return {
    path,
    publicUrl: publicUrlResult.data.publicUrl,
  };
}

export async function removePetAvatar(path: string) {
  await ensureCloudbaseReadSessionInternal();

  const result = await getStorage().remove([path]);

  if (result.error) {
    throw result.error;
  }
}
