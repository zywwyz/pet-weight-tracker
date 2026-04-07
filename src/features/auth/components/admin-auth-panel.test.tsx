import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AdminAuthPanel } from "./admin-auth-panel";

afterEach(() => {
  vi.useRealTimers();
});

describe("AdminAuthPanel", () => {
  it("shows the admin login entry in guest mode", () => {
    render(
      <AdminAuthPanel
        authState={{
          currentUid: null,
          isAdmin: false,
          isInitializing: false,
          isLoading: false,
          status: "guest",
        }}
        onSignIn={vi.fn()}
        onSignOut={vi.fn()}
      />,
    );

    expect(screen.getByRole("heading", { name: "管理员登录" })).toBeInTheDocument();
    expect(screen.getByLabelText("管理员密码")).toHaveAttribute("type", "password");
  });

  it("shows the logged-in admin state", () => {
    render(
      <AdminAuthPanel
        authState={{
          currentUid: "admin-uid-123",
          isAdmin: true,
          isInitializing: false,
          isLoading: false,
          status: "admin",
        }}
        onSignIn={vi.fn()}
        onSignOut={vi.fn()}
      />,
    );

    expect(screen.getByRole("heading", { name: "管理员已登录" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "退出登录" })).toBeInTheDocument();
    expect(screen.getByText("当前登录账号：admin-uid-123")).toBeInTheDocument();
  });

  it("shows a non-admin warning", () => {
    render(
      <AdminAuthPanel
        authState={{
          currentUid: "user-uid-123",
          isAdmin: false,
          isInitializing: false,
          isLoading: false,
          status: "non_admin",
        }}
        onSignIn={vi.fn()}
        onSignOut={vi.fn()}
      />,
    );

    expect(screen.getByRole("alert")).toHaveTextContent("当前账号不是管理员");
    expect(screen.getByText("当前登录账号：user-uid-123")).toBeInTheDocument();
  });

  it("disables actions while busy", () => {
    render(
      <AdminAuthPanel
        authState={{
          currentUid: null,
          isAdmin: false,
          isInitializing: false,
          isLoading: true,
          status: "guest",
        }}
        onSignIn={vi.fn()}
        onSignOut={vi.fn()}
      />,
    );

    expect(screen.getByRole("button", { name: "登录管理员" })).toBeDisabled();
  });

  it("submits the password to the admin sign-in handler", async () => {
    const user = userEvent.setup();
    const onSignIn = vi.fn(async () => undefined);

    render(
      <AdminAuthPanel
        authState={{
          currentUid: null,
          isAdmin: false,
          isInitializing: false,
          isLoading: false,
          status: "guest",
        }}
        onSignIn={onSignIn}
        onSignOut={vi.fn()}
      />,
    );

    await user.type(screen.getByPlaceholderText("输入管理员密码"), "secret-password");
    await user.click(screen.getByRole("button", { name: "登录管理员" }));

    expect(onSignIn).toHaveBeenCalledWith("secret-password");
  });

  it("shows an error when sign-in fails", async () => {
    const user = userEvent.setup();

    render(
      <AdminAuthPanel
        authState={{
          currentUid: null,
          isAdmin: false,
          isInitializing: false,
          isLoading: false,
          status: "guest",
        }}
        onSignIn={vi.fn(async () => {
          throw new Error("登录失败");
        })}
        onSignOut={vi.fn()}
      />,
    );

    await user.type(screen.getByPlaceholderText("输入管理员密码"), "wrong-password");
    await user.click(screen.getByRole("button", { name: "登录管理员" }));

    expect(screen.getByRole("alert")).toHaveTextContent("登录失败");
  });

  it("shows an error when sign-out fails", async () => {
    const user = userEvent.setup();

    render(
      <AdminAuthPanel
        authState={{
          currentUid: "admin-uid-123",
          isAdmin: true,
          isInitializing: false,
          isLoading: false,
          status: "admin",
        }}
        onSignIn={vi.fn()}
        onSignOut={vi.fn(async () => {
          throw new Error("退出失败");
        })}
      />,
    );

    await user.click(screen.getByRole("button", { name: "退出登录" }));

    expect(screen.getByRole("alert")).toHaveTextContent("退出失败");
  });
});
