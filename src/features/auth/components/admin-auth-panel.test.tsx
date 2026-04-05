import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { AdminAuthPanel } from "./admin-auth-panel";

describe("AdminAuthPanel", () => {
  it("shows the admin login entry in guest mode", () => {
    render(
      <AdminAuthPanel
        authState={{
          currentUid: null,
          isAdmin: false,
          isLoading: false,
          status: "guest",
        }}
        onRequestCode={vi.fn()}
        onSignIn={vi.fn()}
        onSignOut={vi.fn()}
      />,
    );

    expect(screen.getByRole("heading", { name: "管理员登录" })).toBeInTheDocument();
    expect(screen.getByLabelText("手机号")).toHaveAttribute("type", "text");
    expect(screen.getByLabelText("短信验证码")).toHaveAttribute("type", "text");
  });

  it("shows the logged-in admin state", () => {
    render(
      <AdminAuthPanel
        authState={{
          currentUid: "admin-uid-123",
          isAdmin: true,
          isLoading: false,
          status: "admin",
        }}
        onRequestCode={vi.fn()}
        onSignIn={vi.fn()}
        onSignOut={vi.fn()}
      />,
    );

    expect(screen.getByRole("heading", { name: "管理员已登录" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "退出登录" })).toBeInTheDocument();
  });

  it("shows a non-admin warning", () => {
    render(
      <AdminAuthPanel
        authState={{
          currentUid: "user-uid-123",
          isAdmin: false,
          isLoading: false,
          status: "non_admin",
        }}
        onRequestCode={vi.fn()}
        onSignIn={vi.fn()}
        onSignOut={vi.fn()}
      />,
    );

    expect(screen.getByRole("alert")).toHaveTextContent("当前账号不是管理员");
  });

  it("disables actions while busy", () => {
    render(
      <AdminAuthPanel
        authState={{
          currentUid: null,
          isAdmin: false,
          isLoading: true,
          status: "guest",
        }}
        onRequestCode={vi.fn()}
        onSignIn={vi.fn()}
        onSignOut={vi.fn()}
      />,
    );

    expect(screen.getByRole("button", { name: "获取验证码" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "登录管理员" })).toBeDisabled();
  });

  it("shows a success helper message after requesting a code", async () => {
    const user = userEvent.setup();
    const onRequestCode = vi.fn(async () => undefined);

    render(
      <AdminAuthPanel
        authState={{
          currentUid: null,
          isAdmin: false,
          isLoading: false,
          status: "guest",
        }}
        onRequestCode={onRequestCode}
        onSignIn={vi.fn()}
        onSignOut={vi.fn()}
      />,
    );

    await user.type(screen.getByPlaceholderText("请输入管理员手机号"), "13800138000");
    await user.click(screen.getByRole("button", { name: "获取验证码" }));

    expect(onRequestCode).toHaveBeenCalledWith("13800138000");
    expect(screen.getByText("验证码已发送，请查看手机短信。")).toBeInTheDocument();
  });

  it("clears the helper message and shows an error when sign-in fails", async () => {
    const user = userEvent.setup();

    render(
      <AdminAuthPanel
        authState={{
          currentUid: null,
          isAdmin: false,
          isLoading: false,
          status: "guest",
        }}
        onRequestCode={vi.fn(async () => undefined)}
        onSignIn={vi.fn(async () => {
          throw new Error("登录失败");
        })}
        onSignOut={vi.fn()}
      />,
    );

    await user.type(screen.getByPlaceholderText("请输入管理员手机号"), "13800138000");
    await user.click(screen.getByRole("button", { name: "获取验证码" }));
    expect(screen.getByText("验证码已发送，请查看手机短信。")).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText("输入收到的验证码"), "123456");
    await user.click(screen.getByRole("button", { name: "登录管理员" }));

    expect(screen.queryByText("验证码已发送，请查看手机短信。")).not.toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("登录失败");
  });

  it("shows an error when sign-out fails", async () => {
    const user = userEvent.setup();

    render(
      <AdminAuthPanel
        authState={{
          currentUid: "admin-uid-123",
          isAdmin: true,
          isLoading: false,
          status: "admin",
        }}
        onRequestCode={vi.fn()}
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
