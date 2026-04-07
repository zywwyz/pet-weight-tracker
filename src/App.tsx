import { StateMessage } from "./components/ui/state-message";
import { DashboardPage } from "./features/dashboard/dashboard-page";
import { readEnv, type RawEnv } from "./lib/env";

export default function App() {
  try {
    readEnv(import.meta.env as RawEnv);
  } catch (error) {
    const description =
      error instanceof Error
        ? `${error.message}。请先在 .env.local 中填写真实的 LeanCloud 配置后再刷新页面。`
        : "请先在 .env.local 中填写真实的 LeanCloud 配置后再刷新页面。";

    return (
      <main className="dashboard-page">
        <StateMessage
          description={description}
          title="还差一点配置"
        />
      </main>
    );
  }

  return <DashboardPage />;
}
