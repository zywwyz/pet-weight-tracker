import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const getCurrentCloudbaseUserSnapshot = vi.fn();
const requestPhoneVerification = vi.fn();
const signInWithPhoneCode = vi.fn();
const signOutCloudbaseUser = vi.fn();

vi.mock("../../lib/cloudbase", () => ({
  getCurrentCloudbaseUserSnapshot,
  requestPhoneVerification,
  signInWithPhoneCode,
  signOutCloudbaseUser,
}));

vi.mock("../../lib/env", () => ({
  readEnv: () => ({
    adminUid: "admin-uid-123",
    avatarBucket: "bucket-name",
    cloudbaseEnvId: "env-id",
  }),
}));

describe("useAdminAuth", () => {
  beforeEach(() => {
    vi.resetModules();
    getCurrentCloudbaseUserSnapshot.mockReset();
    requestPhoneVerification.mockReset();
    signInWithPhoneCode.mockReset();
    signOutCloudbaseUser.mockReset();
  });

  it("resolves to admin after a matching login snapshot", async () => {
    getCurrentCloudbaseUserSnapshot
      .mockResolvedValueOnce({ uid: null })
      .mockResolvedValueOnce({ uid: "admin-uid-123" });
    signInWithPhoneCode.mockResolvedValue(undefined);

    const { useAdminAuth } = await import("./use-admin-auth");
    const { result } = renderHook(() => useAdminAuth());

    await waitFor(() => {
      expect(result.current.authState.isLoading).toBe(false);
    });

    await act(async () => {
      await result.current.signIn("13800138000", "123456");
    });

    expect(signInWithPhoneCode).toHaveBeenCalledWith("13800138000", "123456");
    expect(result.current.authState).toEqual({
      currentUid: "admin-uid-123",
      isAdmin: true,
      isLoading: false,
      status: "admin",
    });
  });

  it("returns to the settled snapshot when sign out fails", async () => {
    getCurrentCloudbaseUserSnapshot
      .mockResolvedValueOnce({ uid: "admin-uid-123" })
      .mockResolvedValueOnce({ uid: "admin-uid-123" });
    signOutCloudbaseUser.mockRejectedValue(new Error("logout failed"));

    const { useAdminAuth } = await import("./use-admin-auth");
    const { result } = renderHook(() => useAdminAuth());

    await waitFor(() => {
      expect(result.current.authState.status).toBe("admin");
    });

    await expect(result.current.signOut()).rejects.toThrow("logout failed");
    expect(result.current.authState).toEqual({
      currentUid: "admin-uid-123",
      isAdmin: true,
      isLoading: false,
      status: "admin",
    });
  });

  it("restores the previous state when sign out and snapshot refresh both fail", async () => {
    getCurrentCloudbaseUserSnapshot
      .mockResolvedValueOnce({ uid: "admin-uid-123" })
      .mockRejectedValueOnce(new Error("snapshot failed"));
    signOutCloudbaseUser.mockRejectedValue(new Error("logout failed"));

    const { useAdminAuth } = await import("./use-admin-auth");
    const { result } = renderHook(() => useAdminAuth());

    await waitFor(() => {
      expect(result.current.authState.status).toBe("admin");
    });

    await expect(result.current.signOut()).rejects.toThrow("logout failed");
    expect(result.current.authState).toEqual({
      currentUid: "admin-uid-123",
      isAdmin: true,
      isLoading: false,
      status: "admin",
    });
  });

  it("clears loading after requestCode fails", async () => {
    getCurrentCloudbaseUserSnapshot.mockResolvedValue({ uid: null });
    requestPhoneVerification.mockRejectedValue(new Error("sms failed"));

    const { useAdminAuth } = await import("./use-admin-auth");
    const { result } = renderHook(() => useAdminAuth());

    await waitFor(() => {
      expect(result.current.authState.isLoading).toBe(false);
    });

    await expect(result.current.requestCode("13800138000")).rejects.toThrow("sms failed");
    expect(result.current.authState).toEqual({
      currentUid: null,
      isAdmin: false,
      isLoading: false,
      status: "guest",
    });
  });
});
