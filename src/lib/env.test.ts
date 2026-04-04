import { describe, expect, it } from "vitest";
import { readEnv } from "./env";

describe("readEnv", () => {
  it("returns the required Supabase settings", () => {
    const env = readEnv({
      VITE_SUPABASE_URL: "https://example.supabase.co",
      VITE_SUPABASE_ANON_KEY: "anon-key",
      VITE_SUPABASE_BUCKET: "pet-avatars",
    });

    expect(env).toEqual({
      supabaseUrl: "https://example.supabase.co",
      supabaseAnonKey: "anon-key",
      avatarBucket: "pet-avatars",
    });
  });

  it.each([
    [
      "VITE_SUPABASE_URL",
      {
        VITE_SUPABASE_ANON_KEY: "anon-key",
        VITE_SUPABASE_BUCKET: "pet-avatars",
      },
      "Missing required environment variable: VITE_SUPABASE_URL",
    ],
    [
      "VITE_SUPABASE_ANON_KEY",
      {
        VITE_SUPABASE_URL: "https://example.supabase.co",
        VITE_SUPABASE_BUCKET: "pet-avatars",
      },
      "Missing required environment variable: VITE_SUPABASE_ANON_KEY",
    ],
    [
      "VITE_SUPABASE_BUCKET",
      {
        VITE_SUPABASE_URL: "https://example.supabase.co",
        VITE_SUPABASE_ANON_KEY: "anon-key",
      },
      "Missing required environment variable: VITE_SUPABASE_BUCKET",
    ],
  ] as const)(
    "throws when %s is missing",
    (_name, rawEnv, message) => {
      expect(() => readEnv(rawEnv)).toThrowError(message);
    },
  );

  it.each([
    [
      "VITE_SUPABASE_URL",
      {
        VITE_SUPABASE_URL: "   ",
        VITE_SUPABASE_ANON_KEY: "anon-key",
        VITE_SUPABASE_BUCKET: "pet-avatars",
      },
      "Missing required environment variable: VITE_SUPABASE_URL",
    ],
    [
      "VITE_SUPABASE_ANON_KEY",
      {
        VITE_SUPABASE_URL: "https://example.supabase.co",
        VITE_SUPABASE_ANON_KEY: "  ",
        VITE_SUPABASE_BUCKET: "pet-avatars",
      },
      "Missing required environment variable: VITE_SUPABASE_ANON_KEY",
    ],
    [
      "VITE_SUPABASE_BUCKET",
      {
        VITE_SUPABASE_URL: "https://example.supabase.co",
        VITE_SUPABASE_ANON_KEY: "anon-key",
        VITE_SUPABASE_BUCKET: "  ",
      },
      "Missing required environment variable: VITE_SUPABASE_BUCKET",
    ],
  ] as const)(
    "throws when %s is blank",
    (_name, rawEnv, message) => {
      expect(() => readEnv(rawEnv)).toThrowError(message);
    },
  );

  it("rejects a bucket name that does not match the schema", () => {
    expect(() =>
      readEnv({
        VITE_SUPABASE_URL: "https://example.supabase.co",
        VITE_SUPABASE_ANON_KEY: "anon-key",
        VITE_SUPABASE_BUCKET: "other-bucket",
      }),
    ).toThrowError('VITE_SUPABASE_BUCKET must be exactly "pet-avatars".');
  });
});
