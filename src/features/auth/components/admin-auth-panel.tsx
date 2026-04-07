import { useState } from "react";

import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import type { AdminAuthState } from "../use-admin-auth";

type Props = {
  authState: AdminAuthState;
  onSignIn: (password: string) => Promise<void> | void;
  onSignOut: () => Promise<void> | void;
};

export function AdminAuthPanel({
  authState,
  onSignIn,
  onSignOut,
}: Props) {
  const [password, setPassword] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);

  const isBusy = authState.isLoading;

  if (authState.isAdmin) {
    return (
      <section aria-label="管理员状态" className="admin-auth-panel">
        <div className="admin-auth-panel__header">
          <h2 className="admin-auth-panel__title">管理员已登录</h2>
          <p className="admin-auth-panel__description">
            当前账号已具备编辑权限，可以继续记录和维护宠物体重数据。
          </p>
          <p className="admin-auth-panel__helper">
            当前登录账号：{authState.currentUid ?? "未登录"}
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
          <p className="admin-auth-panel__error" role="alert">
            {submitError}
          </p>
        ) : null}
      </section>
    );
  }

  return (
    <section aria-label="管理员登录" className="admin-auth-panel">
      <div className="admin-auth-panel__header">
        <h2 className="admin-auth-panel__title">管理员登录</h2>
        <p className="admin-auth-panel__description">
          家人默认只读，管理员登录后才能记录和编辑。
        </p>
      </div>

      <label className="admin-auth-panel__field">
        <span className="admin-auth-panel__label">管理员密码</span>
        <Input
          autoComplete="current-password"
          disabled={isBusy}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="输入管理员密码"
          type="password"
          value={password}
        />
      </label>

      <div className="admin-auth-panel__actions">
        <Button
          disabled={isBusy || password.trim().length === 0}
          onClick={async () => {
            setSubmitError(null);

            try {
              await onSignIn(password);
            } catch (error) {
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
        <p className="admin-auth-panel__error" role="alert">
          当前账号不是管理员，请使用已配置的管理员账号登录。
        </p>
      ) : null}
      {authState.currentUid ? (
        <p className="admin-auth-panel__helper">
          当前登录账号：{authState.currentUid}
        </p>
      ) : null}
      {submitError ? (
        <p className="admin-auth-panel__error" role="alert">
          {submitError}
        </p>
      ) : null}
    </section>
  );
}
