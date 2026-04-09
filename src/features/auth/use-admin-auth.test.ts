import { describe, expect, it } from "vitest";

import { useAdminAuth } from "./use-admin-auth";

describe("useAdminAuth", () => {
  it("returns an always-writable auth state in shared-link mode", () => {
    const auth = useAdminAuth();

    expect(auth.authState).toEqual({
      currentUid: null,
      isAdmin: true,
      isInitializing: false,
      isLoading: false,
      status: "admin",
    });
  });
});
