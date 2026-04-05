import { useState } from "react";

import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import type { AdminAuthState } from "../use-admin-auth";

type Props = {
  authState: AdminAuthState;
  onRequestCode: (phoneNumber: string) => Promise<void> | void;
  onSignIn: (phoneNumber: string, verificationCode: string) => Promise<void> | void;
  onSignOut: () => Promise<void> | void;
};

export function AdminAuthPanel({
  authState,
  onRequestCode,
  onSignIn,
  onSignOut,
}: Props) {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [helperMessage, setHelperMessage] = useState<string | null>(null);

  const isBusy = authState.isLoading;

  if (authState.isAdmin) {
    return (
      <section
        aria-label="管理员状态"
        style={{
          display: "grid",
          gap: "0.9rem",
          padding: "1rem",
          borderRadius: "1rem",
          border: "1px solid #d5dee6",
          background: "#ffffff",
        }}
      >
        <div style={{ display: "grid", gap: "0.35rem" }}>
          <h2 style={{ margin: 0, fontSize: "1.125rem" }}>管理员已登录</h2>
          <p style={{ margin: 0, color: "#52606b", lineHeight: 1.6 }}>
            当前账号已具备编辑权限，可以继续记录和维护宠物体重数据。
          </p>
        </div>
        <Button
          disabled={isBusy}
          onClick={async () => {
            setSubmitError(null);

            try {
              await onSignOut();
            } catch (error) {
              setSubmitError(
                error instanceof Error ? error.message : "暂时无法退出管理员登录。",
              );
            }
          }}
        >
          退出登录
        </Button>
        {submitError ? (
          <p role="alert" style={{ margin: 0, color: "#a12828" }}>
            {submitError}
          </p>
        ) : null}
      </section>
    );
  }

  return (
    <section
      aria-label="管理员登录"
      style={{
        display: "grid",
        gap: "0.9rem",
        padding: "1rem",
        borderRadius: "1rem",
        border: "1px solid #d5dee6",
        background: "#ffffff",
      }}
    >
      <div style={{ display: "grid", gap: "0.35rem" }}>
        <h2 style={{ margin: 0, fontSize: "1.125rem" }}>管理员登录</h2>
        <p style={{ margin: 0, color: "#52606b", lineHeight: 1.6 }}>
          家人默认只读，管理员登录后才能记录和编辑。
        </p>
      </div>

      <label style={{ display: "grid", gap: "0.35rem" }}>
        <span style={{ fontWeight: 600 }}>手机号</span>
        <Input
          autoComplete="tel"
          disabled={isBusy}
          inputMode="tel"
          onChange={(event) => setPhoneNumber(event.target.value)}
          placeholder="请输入管理员手机号"
          value={phoneNumber}
        />
      </label>

      <div
        style={{
          display: "grid",
          gap: "0.75rem",
          gridTemplateColumns: "minmax(0, 1fr)",
        }}
      >
        <Button
          disabled={isBusy || phoneNumber.trim().length === 0}
          onClick={async () => {
            setSubmitError(null);

            try {
              await onRequestCode(phoneNumber.trim());
              setHelperMessage("验证码已发送，请查看手机短信。");
            } catch (error) {
              setHelperMessage(null);
              setSubmitError(
                error instanceof Error ? error.message : "暂时无法发送验证码。",
              );
            }
          }}
          tone="secondary"
        >
          获取验证码
        </Button>

        <label style={{ display: "grid", gap: "0.35rem" }}>
          <span style={{ fontWeight: 600 }}>短信验证码</span>
          <Input
            autoComplete="one-time-code"
            disabled={isBusy}
            inputMode="numeric"
            onChange={(event) => setVerificationCode(event.target.value)}
            placeholder="输入收到的验证码"
            value={verificationCode}
          />
        </label>

        <Button
          disabled={
            isBusy || phoneNumber.trim().length === 0 || verificationCode.trim().length === 0
          }
          onClick={async () => {
            setSubmitError(null);
            setHelperMessage(null);

            try {
              await onSignIn(phoneNumber.trim(), verificationCode.trim());
            } catch (error) {
              setHelperMessage(null);
              setSubmitError(
                error instanceof Error ? error.message : "暂时无法完成管理员登录。",
              );
            }
          }}
        >
          登录管理员
        </Button>
      </div>

      {authState.status === "non_admin" ? (
        <p role="alert" style={{ margin: 0, color: "#a12828" }}>
          当前账号不是管理员，请使用已配置的管理员账号登录。
        </p>
      ) : null}
      {submitError ? (
        <p role="alert" style={{ margin: 0, color: "#a12828" }}>
          {submitError}
        </p>
      ) : null}
      {helperMessage ? <p style={{ margin: 0, color: "#2f6f44" }}>{helperMessage}</p> : null}
    </section>
  );
}
