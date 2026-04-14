import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { fixturePets, fixtureWeightRecords } from "../../../test/fixtures";
import { DashboardPage } from "../../dashboard/dashboard-page";

vi.mock("../../auth/use-admin-auth", () => ({
  useAdminAuth: () => ({
    authState: {
      currentUid: "admin-uid-123",
      isAdmin: true,
      isLoading: false,
      status: "admin",
    },
    requestCode: async () => undefined,
    signIn: async () => undefined,
    signOut: async () => undefined,
  }),
}));

class ResizeObserverMock {
  observe() {}

  unobserve() {}

  disconnect() {}
}

const originalResizeObserver = window.ResizeObserver;
const originalClientWidth = Object.getOwnPropertyDescriptor(
  HTMLElement.prototype,
  "clientWidth",
);
const originalClientHeight = Object.getOwnPropertyDescriptor(
  HTMLElement.prototype,
  "clientHeight",
);
const originalOffsetWidth = Object.getOwnPropertyDescriptor(
  HTMLElement.prototype,
  "offsetWidth",
);
const originalOffsetHeight = Object.getOwnPropertyDescriptor(
  HTMLElement.prototype,
  "offsetHeight",
);

describe("PetDetailPanel", () => {
  beforeEach(() => {
    Object.defineProperty(window, "ResizeObserver", {
      configurable: true,
      writable: true,
      value: ResizeObserverMock,
    });

    Object.defineProperty(HTMLElement.prototype, "clientWidth", {
      configurable: true,
      value: 960,
    });

    Object.defineProperty(HTMLElement.prototype, "clientHeight", {
      configurable: true,
      value: 540,
    });

    Object.defineProperty(HTMLElement.prototype, "offsetWidth", {
      configurable: true,
      value: 960,
    });

    Object.defineProperty(HTMLElement.prototype, "offsetHeight", {
      configurable: true,
      value: 540,
    });
  });

  afterEach(() => {
    if (originalResizeObserver == null) {
      Reflect.deleteProperty(window, "ResizeObserver");
    } else {
      Object.defineProperty(window, "ResizeObserver", {
        configurable: true,
        writable: true,
        value: originalResizeObserver,
      });
    }

    if (originalClientWidth) {
      Object.defineProperty(HTMLElement.prototype, "clientWidth", originalClientWidth);
    }

    if (originalClientHeight) {
      Object.defineProperty(HTMLElement.prototype, "clientHeight", originalClientHeight);
    }

    if (originalOffsetWidth) {
      Object.defineProperty(HTMLElement.prototype, "offsetWidth", originalOffsetWidth);
    }

    if (originalOffsetHeight) {
      Object.defineProperty(HTMLElement.prototype, "offsetHeight", originalOffsetHeight);
    }

    vi.restoreAllMocks();
  });

  it("renders the selected pet's trend and history, and updates when selection changes", async () => {
    const user = userEvent.setup();

    render(<DashboardPage pets={fixturePets} records={fixtureWeightRecords} />);

    const detailPanel = screen.getByRole("region", { name: "当前宠物详情" });

    expect(within(detailPanel).getByRole("heading", { name: "Mochi 的详情" })).toBeInTheDocument();
    expect(within(detailPanel).getByText("这里会显示 Mochi 最近的体重趋势和历史记录。")).toBeInTheDocument();
    expect(within(detailPanel).getByLabelText("Mochi 的趋势图")).toBeInTheDocument();
    expect(within(detailPanel).getByRole("heading", { name: "体重记录" })).toBeInTheDocument();
    expect(within(detailPanel).getByText("After breakfast")).toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: /pumpkin/i }));

    expect(
      within(detailPanel).getByRole("heading", { name: "Pumpkin 的详情" }),
    ).toBeInTheDocument();
    expect(
      within(detailPanel).getByText("这里会显示 Pumpkin 最近的体重趋势和历史记录。"),
    ).toBeInTheDocument();
    expect(within(detailPanel).getByLabelText("Pumpkin 的趋势图")).toBeInTheDocument();
    expect(within(detailPanel).getByText("已记录首次称重")).toBeInTheDocument();
    expect(within(detailPanel).getByText("Morning check")).toBeInTheDocument();
  });

  it("renders a decrease summary without a leading plus sign", () => {
    render(
      <DashboardPage
        pets={fixturePets}
        records={[
          {
            id: "record-older",
            petId: "pet-alpha",
            recordedOn: "2026-03-01",
            weight: 4.3,
            note: "Earlier weigh-in",
            createdAt: "2026-03-01T10:00:00.000Z",
          },
          {
            id: "record-newer",
            petId: "pet-alpha",
            recordedOn: "2026-03-03",
            weight: 4.1,
            note: "Latest weigh-in",
            createdAt: "2026-03-03T10:00:00.000Z",
          },
        ]}
      />,
    );

    const detailPanel = screen.getByRole("region", { name: "当前宠物详情" });

    expect(within(detailPanel).getByText("比上次减少 0.2 kg")).toBeInTheDocument();
    expect(within(detailPanel).queryByText("比上次减少 +0.2 kg")).not.toBeInTheDocument();
  });

  it("keeps multiple local records from the same day visible in the selected pet history", async () => {
    const user = userEvent.setup();

    render(<DashboardPage pets={fixturePets} records={fixtureWeightRecords} />);

    const form = screen.getByRole("form", { name: "快速记录表单" });

    await user.clear(within(form).getByLabelText("记录日期"));
    await user.type(within(form).getByLabelText("记录日期"), "2026-03-04");
    await user.type(within(form).getByLabelText("体重（kg）"), "4.4");
    await user.type(within(form).getByLabelText("备注"), "Morning follow-up");
    await user.click(within(form).getByRole("button", { name: "保存记录" }));

    await user.clear(within(form).getByLabelText("体重（kg）"));
    await user.type(within(form).getByLabelText("体重（kg）"), "4.5");
    await user.clear(within(form).getByLabelText("备注"));
    await user.type(within(form).getByLabelText("备注"), "Evening follow-up");
    await user.click(within(form).getByRole("button", { name: "保存记录" }));

    const detailPanel = screen.getByRole("region", { name: "当前宠物详情" });

    expect(within(detailPanel).getByText("Morning follow-up")).toBeInTheDocument();
    expect(within(detailPanel).getByText("Evening follow-up")).toBeInTheDocument();
    expect(within(detailPanel).getByText("体重：4.4 kg")).toBeInTheDocument();
    expect(within(detailPanel).getByText("体重：4.5 kg")).toBeInTheDocument();
  });

  it("reconciles a local-created record when an incoming canonical record with matching content appears", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <DashboardPage pets={fixturePets} records={fixtureWeightRecords} />,
    );

    const form = screen.getByRole("form", { name: "快速记录表单" });

    await user.clear(within(form).getByLabelText("记录日期"));
    await user.type(within(form).getByLabelText("记录日期"), "2026-03-04");
    await user.type(within(form).getByLabelText("体重（kg）"), "4.7");
    await user.type(within(form).getByLabelText("备注"), "Synced from server");
    await user.click(within(form).getByRole("button", { name: "保存记录" }));

    const detailPanel = screen.getByRole("region", { name: "当前宠物详情" });
    expect(within(detailPanel).getByText("Synced from server")).toBeInTheDocument();

    rerender(
      <DashboardPage
        pets={fixturePets}
        records={[
          ...fixtureWeightRecords,
          {
            createdAt: "2026-03-04T12:00:00.000Z",
            id: "record-4",
            note: "Synced from server",
            petId: "pet-alpha",
            recordedOn: "2026-03-04",
            weight: 4.7,
          },
        ]}
      />,
    );

    expect(within(detailPanel).getAllByText("Synced from server")).toHaveLength(1);
    expect(within(detailPanel).getAllByText("体重：4.7 kg")).toHaveLength(1);
  });

  it("preserves the non-matching same-day local record when one canonical same-day record arrives", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <DashboardPage pets={fixturePets} records={fixtureWeightRecords} />,
    );

    const form = screen.getByRole("form", { name: "快速记录表单" });

    await user.clear(within(form).getByLabelText("记录日期"));
    await user.type(within(form).getByLabelText("记录日期"), "2026-03-04");
    await user.type(within(form).getByLabelText("体重（kg）"), "4.4");
    await user.type(within(form).getByLabelText("备注"), "Morning follow-up");
    await user.click(within(form).getByRole("button", { name: "保存记录" }));

    await user.clear(within(form).getByLabelText("体重（kg）"));
    await user.type(within(form).getByLabelText("体重（kg）"), "4.5");
    await user.clear(within(form).getByLabelText("备注"));
    await user.type(within(form).getByLabelText("备注"), "Evening follow-up draft");
    await user.click(within(form).getByRole("button", { name: "保存记录" }));

    const detailPanel = screen.getByRole("region", { name: "当前宠物详情" });

    expect(within(detailPanel).getByText("Morning follow-up")).toBeInTheDocument();
    expect(within(detailPanel).getByText("Evening follow-up draft")).toBeInTheDocument();

    rerender(
      <DashboardPage
        pets={fixturePets}
        records={[
          ...fixtureWeightRecords,
          {
            createdAt: "2026-03-04T12:00:00.000Z",
            id: "record-4",
            note: "Evening follow-up synced",
            petId: "pet-alpha",
            recordedOn: "2026-03-04",
            weight: 4.5,
          },
        ]}
      />,
    );

    expect(within(detailPanel).getByText("Morning follow-up")).toBeInTheDocument();
    expect(within(detailPanel).queryByText("Evening follow-up draft")).not.toBeInTheDocument();
    expect(within(detailPanel).getByText("Evening follow-up synced")).toBeInTheDocument();
    expect(within(detailPanel).getAllByText("体重：4.4 kg")).toHaveLength(1);
    expect(within(detailPanel).getAllByText("体重：4.5 kg")).toHaveLength(1);
  });

  it("treats a new local same-day record as the latest entry when persisted records already exist for that day", async () => {
    const user = userEvent.setup();

    render(
      <DashboardPage
        pets={fixturePets}
        records={[
          ...fixtureWeightRecords,
          {
            createdAt: "2026-03-04T12:00:00.000Z",
            id: "record-4",
            note: "Persisted midday entry",
            petId: "pet-alpha",
            recordedOn: "2026-03-04",
            weight: 4.7,
          },
        ]}
      />,
    );

    const form = screen.getByRole("form", { name: "快速记录表单" });

    await user.clear(within(form).getByLabelText("记录日期"));
    await user.type(within(form).getByLabelText("记录日期"), "2026-03-04");
    await user.type(within(form).getByLabelText("体重（kg）"), "4.8");
    await user.type(within(form).getByLabelText("备注"), "Local evening entry");
    await user.click(within(form).getByRole("button", { name: "保存记录" }));

    const detailPanel = screen.getByRole("region", { name: "当前宠物详情" });
    const historyCard = within(detailPanel)
      .getByRole("heading", { name: "体重记录" })
      .closest(".ui-card");

    if (!(historyCard instanceof HTMLElement)) {
      throw new Error("Expected record history card to be present.");
    }

    const historyItems = within(historyCard).getAllByRole("listitem");

    expect(within(detailPanel).getByText("4.8 kg")).toBeInTheDocument();
    expect(historyItems[0]).toHaveTextContent("Local evening entry");
    expect(historyItems[1]).toHaveTextContent("Persisted midday entry");
  });

  it("creates stable distinct pets when local pet names collide", async () => {
    const user = userEvent.setup();
    const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    render(<DashboardPage pets={fixturePets} records={fixtureWeightRecords} />);

    await user.click(screen.getByRole("button", { name: "添加宠物" }));
    await user.type(screen.getByLabelText("宠物名字"), "Mochi");
    await user.click(screen.getByRole("button", { name: "保存宠物" }));

    await user.click(screen.getByRole("button", { name: "添加宠物" }));
    await user.type(screen.getByLabelText("宠物名字"), "Mochi");
    await user.click(screen.getByRole("button", { name: "保存宠物" }));

    expect(screen.getAllByRole("radio")).toHaveLength(4);
    expect(
      consoleErrorSpy.mock.calls.some(([message]) =>
        String(message).includes("Encountered two children with the same key"),
      ),
    ).toBe(false);
  });
});
