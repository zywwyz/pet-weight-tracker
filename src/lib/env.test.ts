import { describe, expect, it } from "vitest";

import { readEnv } from "./env";

describe("readEnv", () => {
  it("returns the configured Supabase settings", () => {
    const env = readEnv({
      VITE_SUPABASE_ANON_KEY: "public-anon-key",
      VITE_SUPABASE_BUCKET: "pet-avatars",
      VITE_SUPABASE_URL: "https://example.supabase.co",
    });

    expect(env).toEqual({
      avatarBucket: "pet-avatars",
      supabaseAnonKey: "public-anon-key",
      supabaseUrl: "https://example.supabase.co",
    });
  });

  it("throws when the Supabase url is missing", () => {
    expect(() =>
      readEnv({
        VITE_SUPABASE_ANON_KEY: "public-anon-key",
        VITE_SUPABASE_BUCKET: "pet-avatars",
      }),
    ).toThrowError("Missing required environment variable: VITE_SUPABASE_URL");
  });

  it("throws when the anon key is missing", () => {
    expect(() =>
      readEnv({
        VITE_SUPABASE_BUCKET: "pet-avatars",
        VITE_SUPABASE_URL: "https://example.supabase.co",
      }),
    ).toThrowError("Missing required environment variable: VITE_SUPABASE_ANON_KEY");
  });

  it("throws when the avatar bucket is missing", () => {
    expect(() =>
      readEnv({
        VITE_SUPABASE_ANON_KEY: "public-anon-key",
        VITE_SUPABASE_URL: "https://example.supabase.co",
      }),
    ).toThrowError("Missing required environment variable: VITE_SUPABASE_BUCKET");
  });

  it("rejects placeholder Supabase urls", () => {
    expect(() =>
      readEnv({
        VITE_SUPABASE_ANON_KEY: "public-anon-key",
        VITE_SUPABASE_BUCKET: "pet-avatars",
        VITE_SUPABASE_URL: "https://your-supabase-project.supabase.co",
      }),
    ).toThrowError(
      "Environment variable is still using a placeholder value: VITE_SUPABASE_URL",
    );
  });
});
