import { describe, expect, it } from "vitest";
import { readEnv } from "./env";

describe("readEnv", () => {
  it("returns the configured admin uid", () => {
    const env = readEnv({
      VITE_ADMIN_UID: "admin-uid-123",
      VITE_CLOUDBASE_BUCKET: "bucket-name",
      VITE_CLOUDBASE_ENV: "pet-weight-123456",
    });

    expect(env.adminUid).toBe("admin-uid-123");
  });

  it("returns the required CloudBase settings", () => {
    const env = readEnv({
      VITE_ADMIN_UID: "admin-uid-123",
      VITE_CLOUDBASE_BUCKET: "7a79-demo-env-1234567890",
      VITE_CLOUDBASE_ENV: "pet-weight-123456",
    });

    expect(env).toEqual({
      adminUid: "admin-uid-123",
      cloudbaseEnvId: "pet-weight-123456",
      avatarBucket: "7a79-demo-env-1234567890",
    });
  });

  it.each([
    [
      "VITE_ADMIN_UID",
      {
        VITE_CLOUDBASE_BUCKET: "pet-avatars",
        VITE_CLOUDBASE_ENV: "pet-weight-123456",
      },
      "Missing required environment variable: VITE_ADMIN_UID",
    ],
    [
      "VITE_CLOUDBASE_ENV",
      {
        VITE_ADMIN_UID: "admin-uid-123",
        VITE_CLOUDBASE_BUCKET: "pet-avatars",
      },
      "Missing required environment variable: VITE_CLOUDBASE_ENV",
    ],
    [
      "VITE_CLOUDBASE_BUCKET",
      {
        VITE_ADMIN_UID: "admin-uid-123",
        VITE_CLOUDBASE_ENV: "pet-weight-123456",
      },
      "Missing required environment variable: VITE_CLOUDBASE_BUCKET",
    ],
  ] as const)(
    "throws when %s is missing",
    (_name, rawEnv, message) => {
      expect(() => readEnv(rawEnv)).toThrowError(message);
    },
  );

  it.each([
    [
      "VITE_ADMIN_UID",
      {
        VITE_ADMIN_UID: "   ",
        VITE_CLOUDBASE_BUCKET: "pet-avatars",
        VITE_CLOUDBASE_ENV: "pet-weight-123456",
      },
      "Missing required environment variable: VITE_ADMIN_UID",
    ],
    [
      "VITE_CLOUDBASE_ENV",
      {
        VITE_ADMIN_UID: "admin-uid-123",
        VITE_CLOUDBASE_BUCKET: "pet-avatars",
        VITE_CLOUDBASE_ENV: "   ",
      },
      "Missing required environment variable: VITE_CLOUDBASE_ENV",
    ],
    [
      "VITE_CLOUDBASE_BUCKET",
      {
        VITE_ADMIN_UID: "admin-uid-123",
        VITE_CLOUDBASE_BUCKET: "  ",
        VITE_CLOUDBASE_ENV: "pet-weight-123456",
      },
      "Missing required environment variable: VITE_CLOUDBASE_BUCKET",
    ],
  ] as const)(
    "throws when %s is blank",
    (_name, rawEnv, message) => {
      expect(() => readEnv(rawEnv)).toThrowError(message);
    },
  );

  it("accepts the existing CloudBase bucket name", () => {
    const env = readEnv({
      VITE_ADMIN_UID: "admin-uid-123",
      VITE_CLOUDBASE_BUCKET: "7a79-zyw-personal-trash-5dkgybc2ccb42-1419412221",
      VITE_CLOUDBASE_ENV: "zyw-personal-trash-5dkgybc2ccb42",
    });

    expect(env.avatarBucket).toBe(
      "7a79-zyw-personal-trash-5dkgybc2ccb42-1419412221",
    );
  });
});
