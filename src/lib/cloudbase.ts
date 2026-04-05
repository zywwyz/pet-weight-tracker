import cloudbase from "@cloudbase/js-sdk";

import { readEnv, type RawEnv } from "./env";

let cachedEnv: ReturnType<typeof readEnv> | null = null;
let cachedCloudbaseApp: ReturnType<typeof cloudbase.init> | null = null;
let anonymousSignInPromise: Promise<void> | null = null;
let authTransitionPromise: Promise<void> = Promise.resolve();
let latestPhoneVerificationRequestId = 0;

export type CloudbaseUserSnapshot = {
  uid: string | null;
};

export type CloudbaseVerificationInfo = {
  verification_id: string;
  is_user?: boolean;
  [key: string]: unknown;
};

type StoredCloudbaseVerificationInfo = CloudbaseVerificationInfo & {
  is_user: boolean;
};

let latestPhoneVerification:
  | {
      phoneNumber: string;
      verificationInfo: StoredCloudbaseVerificationInfo;
    }
  | null = null;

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

function runCloudbaseAuthTransition<T>(operation: () => Promise<T>) {
  const transition = authTransitionPromise.then(operation);

  authTransitionPromise = transition.then(
    () => undefined,
    () => undefined,
  );

  return transition;
}

async function readCurrentCloudbaseUser() {
  const user = await getCloudbaseApp().auth.getCurrentUser();

  return user;
}

async function getCurrentCloudbaseLoginType() {
  const user = await readCurrentCloudbaseUser();

  return user?.loginType ?? null;
}

export async function getCurrentCloudbaseUserSnapshot(): Promise<CloudbaseUserSnapshot> {
  await authTransitionPromise;
  const user = await readCurrentCloudbaseUser();
  const loginType = user?.loginType ?? null;

  return {
    uid: loginType === "ANONYMOUS" ? null : (user?.uid ?? null),
  };
}

async function ensureCloudbaseReadSessionInternal() {
  const currentLoginType = await getCurrentCloudbaseLoginType();

  if (currentLoginType != null) {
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
  await runCloudbaseAuthTransition(async () => {
    const currentLoginType = await getCurrentCloudbaseLoginType();

    if (currentLoginType === "ANONYMOUS") {
      return;
    }

    if (currentLoginType != null) {
      await getCloudbaseApp().auth.signOut();
    }

    await ensureCloudbaseReadSessionInternal();
  });
}

export async function ensureCloudbaseReadSession() {
  await runCloudbaseAuthTransition(async () => {
    await ensureCloudbaseReadSessionInternal();
  });
}

export async function getCurrentCloudbaseUserUid() {
  const snapshot = await getCurrentCloudbaseUserSnapshot();

  return snapshot.uid;
}

export async function requestPhoneVerification(
  phoneNumber: string,
): Promise<CloudbaseVerificationInfo> {
  const requestId = ++latestPhoneVerificationRequestId;
  const verificationInfo = (await getCloudbaseApp().auth.getVerification({
    phone_number: phoneNumber,
  })) as CloudbaseVerificationInfo;

  if (verificationInfo.verification_id == null) {
    throw new Error("CloudBase 未返回验证码验证信息。");
  }

  const normalizedVerificationInfo: StoredCloudbaseVerificationInfo = {
    ...verificationInfo,
    is_user: verificationInfo.is_user ?? false,
  };

  if (requestId === latestPhoneVerificationRequestId) {
    latestPhoneVerification = {
      phoneNumber,
      verificationInfo: normalizedVerificationInfo,
    };
  }

  return normalizedVerificationInfo;
}

export async function signInWithPhoneCode(
  phoneNumber: string,
  verificationCode: string,
) {
  return runCloudbaseAuthTransition(async () => {
    const verificationInfo =
      latestPhoneVerification?.phoneNumber === phoneNumber
        ? latestPhoneVerification.verificationInfo
        : null;

    if (verificationInfo == null) {
      throw new Error("请先获取手机验证码。");
    }

    const loginState = await getCloudbaseApp().auth.signInWithSms({
      phoneNum: phoneNumber,
      verificationCode,
      verificationInfo,
    });

    latestPhoneVerification = null;

    return loginState;
  });
}

export async function signOutCloudbaseUser() {
  await runCloudbaseAuthTransition(async () => {
    await getCloudbaseApp().auth.signOut();
    latestPhoneVerification = null;
  });
}

async function ensureCloudbaseStorageSession() {
  await authTransitionPromise;
  const currentLoginType = await getCurrentCloudbaseLoginType();

  if (currentLoginType == null || currentLoginType === "ANONYMOUS") {
    throw new Error("当前账号没有编辑权限。");
  }
}

function getStorage() {
  return getCloudbaseApp().storage.from(getAvatarBucket());
}

export async function uploadPetAvatar(file: File): Promise<UploadedPetAvatar> {
  await ensureCloudbaseStorageSession();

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
  await ensureCloudbaseStorageSession();

  const result = await getStorage().remove([path]);

  if (result.error) {
    throw result.error;
  }
}
