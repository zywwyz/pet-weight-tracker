import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const getCurrentLeancloudUserSnapshot = vi.fn();
const signInWithAdminPassword = vi.fn();
const signOutLeancloudUser = vi.fn();

vi.mock("../../lib/leancloud", () => ({
  getCurrentLeancloudUserSnapshot,
  signInWithAdminPassword,
  signOutLeancloudUser,
}));

vi.mock("../../lib/env", () => ({
  readEnv: () => ({
    adminUsername: "house-admin",
    leancloudAppId: "app-id",
    leancloudAppKey: "app-key",
    leancloudServerUrl: "https://example.leanapp.cn",
  }),
}));

describe("useAdminAuth", () => {
  beforeEach(() => {
    vi.resetModules();
    getCurrentLeancloudUserSnapshot.mockReset();
    signInWithAdminPassword.mockReset();
    signOutLeancloudUser.mockReset();
  });

  it("resolves to admin after a matching login snapshot", async () => {
    getCurrentLeancloudUserSnapshot
      .mockResolvedValueOnce({ id: null, username: null })
      .mockResolvedValueOnce({ id: "user-1", username: "house-admin" });
    signInWithAdminPassword.mockResolvedValue(undefined);

    const { useAdminAuth } = await import("./use-admin-auth");
    const { result } = renderHook(() => useAdminAuth());

    await waitFor(() => {
      expect(result.current.authState.isLoading).toBe(false);
    });

    await act(async () => {
      await result.current.signIn("secret-password");
    });

    expect(signInWithAdminPassword).toHaveBeenCalledWith("secret-password");
    expect(result.current.authState).toEqual({
      currentUid: "house-admin",
      isAdmin: true,
      isInitializing: false,
      isLoading: false,
      status: "admin",
    });
  });

  it("returns to the settled snapshot when sign out fails", async () => {
    getCurrentLeancloudUserSnapshot
      .mockResolvedValueOnce({ id: "user-1", username: "house-admin" })
      .mockResolvedValueOnce({ id: "user-1", username: "house-admin" });
    signOutLeancloudUser.mockRejectedValue(new Error("logout failed"));

    const { useAdminAuth } = await import("./use-admin-auth");
    const { result } = renderHook(() => useAdminAuth());

    await waitFor(() => {
      expect(result.current.authState.status).toBe("admin");
    });

    let receivedError: unknown;

    await act(async () => {
      try {
        await result.current.signOut();
      } catch (error) {
        receivedError = error;
      }
    });

    expect(receivedError).toBeInstanceOf(Error);
    expect((receivedError as Error).message).toBe("logout failed");
    expect(result.current.authState).toEqual({
      currentUid: "house-admin",
      isAdmin: true,
      isInitializing: false,
      isLoading: false,
      status: "admin",
    });
  });

  it("restores the previous state when sign out and snapshot refresh both fail", async () => {
    getCurrentLeancloudUserSnapshot
      .mockResolvedValueOnce({ id: "user-1", username: "house-admin" })
      .mockRejectedValueOnce(new Error("snapshot failed"));
    signOutLeancloudUser.mockRejectedValue(new Error("logout failed"));

    const { useAdminAuth } = await import("./use-admin-auth");
    const { result } = renderHook(() => useAdminAuth());

    await waitFor(() => {
      expect(result.current.authState.status).toBe("admin");
    });

    let receivedError: unknown;

    await act(async () => {
      try {
        await result.current.signOut();
      } catch (error) {
        receivedError = error;
      }
    });

    expect(receivedError).toBeInstanceOf(Error);
    expect((receivedError as Error).message).toBe("logout failed");
    expect(result.current.authState).toEqual({
      currentUid: "house-admin",
      isAdmin: true,
      isInitializing: false,
      isLoading: false,
      status: "admin",
    });
  });

  it("clears loading after sign-in fails", async () => {
    getCurrentLeancloudUserSnapshot.mockResolvedValue({ id: null, username: null });
    signInWithAdminPassword.mockRejectedValue(new Error("password failed"));

    const { useAdminAuth } = await import("./use-admin-auth");
    const { result } = renderHook(() => useAdminAuth());

    await waitFor(() => {
      expect(result.current.authState.isLoading).toBe(false);
    });

    let receivedError: unknown;

    await act(async () => {
      try {
        await result.current.signIn("bad-password");
      } catch (error) {
        receivedError = error;
      }
    });

    expect(receivedError).toBeInstanceOf(Error);
    expect((receivedError as Error).message).toBe("password failed");
    expect(result.current.authState).toEqual({
      currentUid: null,
      isAdmin: false,
      isInitializing: false,
      isLoading: false,
      status: "guest",
    });
  });
});
