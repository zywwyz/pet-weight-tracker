import { describe, expect, it } from "vitest";
import { readEnv } from "./env";

describe("readEnv", () => {
  it("returns the configured admin username", () => {
    const env = readEnv({
      VITE_ADMIN_USERNAME: "house-admin",
      VITE_LEANCLOUD_APP_ID: "app-id",
      VITE_LEANCLOUD_APP_KEY: "app-key",
      VITE_LEANCLOUD_SERVER_URL: "https://example.leanapp.cn",
    });

    expect(env.adminUsername).toBe("house-admin");
  });

  it("returns the required LeanCloud settings", () => {
    const env = readEnv({
      VITE_ADMIN_USERNAME: "house-admin",
      VITE_LEANCLOUD_APP_ID: "app-id",
      VITE_LEANCLOUD_APP_KEY: "app-key",
      VITE_LEANCLOUD_SERVER_URL: "https://example.leanapp.cn",
    });

    expect(env).toEqual({
      adminUsername: "house-admin",
      leancloudAppId: "app-id",
      leancloudAppKey: "app-key",
      leancloudServerUrl: "https://example.leanapp.cn",
    });
  });

  it.each([
    [
      "VITE_ADMIN_USERNAME",
      {
        VITE_LEANCLOUD_APP_ID: "app-id",
        VITE_LEANCLOUD_APP_KEY: "app-key",
        VITE_LEANCLOUD_SERVER_URL: "https://example.leanapp.cn",
      },
      "Missing required environment variable: VITE_ADMIN_USERNAME",
    ],
    [
      "VITE_LEANCLOUD_APP_ID",
      {
        VITE_ADMIN_USERNAME: "house-admin",
        VITE_LEANCLOUD_APP_KEY: "app-key",
        VITE_LEANCLOUD_SERVER_URL: "https://example.leanapp.cn",
      },
      "Missing required environment variable: VITE_LEANCLOUD_APP_ID",
    ],
    [
      "VITE_LEANCLOUD_APP_KEY",
      {
        VITE_ADMIN_USERNAME: "house-admin",
        VITE_LEANCLOUD_APP_ID: "app-id",
        VITE_LEANCLOUD_SERVER_URL: "https://example.leanapp.cn",
      },
      "Missing required environment variable: VITE_LEANCLOUD_APP_KEY",
    ],
    [
      "VITE_LEANCLOUD_SERVER_URL",
      {
        VITE_ADMIN_USERNAME: "house-admin",
        VITE_LEANCLOUD_APP_ID: "app-id",
        VITE_LEANCLOUD_APP_KEY: "app-key",
      },
      "Missing required environment variable: VITE_LEANCLOUD_SERVER_URL",
    ],
  ] as const)(
    "throws when %s is missing",
    (_name, rawEnv, message) => {
      expect(() => readEnv(rawEnv)).toThrowError(message);
    },
  );

  it.each([
    [
      "VITE_ADMIN_USERNAME",
      {
        VITE_ADMIN_USERNAME: "   ",
        VITE_LEANCLOUD_APP_ID: "app-id",
        VITE_LEANCLOUD_APP_KEY: "app-key",
        VITE_LEANCLOUD_SERVER_URL: "https://example.leanapp.cn",
      },
      "Missing required environment variable: VITE_ADMIN_USERNAME",
    ],
    [
      "VITE_LEANCLOUD_APP_ID",
      {
        VITE_ADMIN_USERNAME: "house-admin",
        VITE_LEANCLOUD_APP_ID: "   ",
        VITE_LEANCLOUD_APP_KEY: "app-key",
        VITE_LEANCLOUD_SERVER_URL: "https://example.leanapp.cn",
      },
      "Missing required environment variable: VITE_LEANCLOUD_APP_ID",
    ],
    [
      "VITE_LEANCLOUD_APP_KEY",
      {
        VITE_ADMIN_USERNAME: "house-admin",
        VITE_LEANCLOUD_APP_ID: "app-id",
        VITE_LEANCLOUD_APP_KEY: "   ",
        VITE_LEANCLOUD_SERVER_URL: "https://example.leanapp.cn",
      },
      "Missing required environment variable: VITE_LEANCLOUD_APP_KEY",
    ],
    [
      "VITE_LEANCLOUD_SERVER_URL",
      {
        VITE_ADMIN_USERNAME: "house-admin",
        VITE_LEANCLOUD_APP_ID: "app-id",
        VITE_LEANCLOUD_APP_KEY: "app-key",
        VITE_LEANCLOUD_SERVER_URL: "   ",
      },
      "Missing required environment variable: VITE_LEANCLOUD_SERVER_URL",
    ],
  ] as const)(
    "throws when %s is blank",
    (_name, rawEnv, message) => {
      expect(() => readEnv(rawEnv)).toThrowError(message);
    },
  );

  it("ignores legacy CloudBase variables when they are present", () => {
    const env = readEnv({
      VITE_ADMIN_USERNAME: "house-admin",
      VITE_CLOUDBASE_BUCKET: "7a79-zyw-personal-trash-5dkgybc2ccb42-1419412221",
      VITE_CLOUDBASE_ENV: "zyw-personal-trash-5dkgybc2ccb42",
      VITE_LEANCLOUD_APP_ID: "app-id",
      VITE_LEANCLOUD_APP_KEY: "app-key",
      VITE_LEANCLOUD_SERVER_URL: "https://example.leanapp.cn",
    });

    expect(env).toEqual({
      adminUsername: "house-admin",
      leancloudAppId: "app-id",
      leancloudAppKey: "app-key",
      leancloudServerUrl: "https://example.leanapp.cn",
    });
  });
});
