import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { fixturePets, fixtureWeightRecords } from "../../../test/fixtures";
import { DashboardPage } from "../../dashboard/dashboard-page";
import { RecordForm } from "./record-form";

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

if (!("ResizeObserver" in window)) {
  Object.defineProperty(window, "ResizeObserver", {
    configurable: true,
    writable: true,
    value: ResizeObserverMock,
  });
}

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

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("RecordForm", () => {
  it("blocks submit when weight is missing", async () => {
    const user = userEvent.setup();
    const handleSubmit = vi.fn();

    render(<RecordForm pets={fixturePets} onSubmit={handleSubmit} />);

    await user.type(screen.getByLabelText("记录日期"), "2026-03-04");
    await user.click(screen.getByRole("button", { name: "保存记录" }));

    expect(screen.getByText("请输入体重。")).toBeInTheDocument();
    expect(handleSubmit).not.toHaveBeenCalled();
  });

  it("associates validation messages with the invalid control", async () => {
    const user = userEvent.setup();

    render(<RecordForm pets={fixturePets} onSubmit={vi.fn()} />);

    await user.click(screen.getByRole("button", { name: "保存记录" }));

    const weightInput = screen.getByRole("spinbutton");
    const errorMessage = screen.getByRole("alert");

    expect(weightInput).toHaveAttribute("aria-describedby", errorMessage.id);
  });

  it("uses the local calendar date for the recorded-on default", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-04-01T23:30:00.000Z"));
    vi.spyOn(Date.prototype, "getTimezoneOffset").mockReturnValue(-120);

    render(<RecordForm pets={fixturePets} onSubmit={vi.fn()} />);

    expect(screen.getByLabelText("记录日期")).toHaveValue("2026-04-02");
  });

  it("does not clobber an in-progress pet choice when the pets prop identity changes", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <RecordForm initialPetId="pet-alpha" pets={fixturePets} onSubmit={vi.fn()} />,
    );

    await user.selectOptions(screen.getByLabelText("宠物"), "pet-bravo");

    rerender(
      <RecordForm
        initialPetId="pet-alpha"
        pets={fixturePets.map((pet) => ({ ...pet }))}
        onSubmit={vi.fn()}
      />,
    );

    expect(screen.getByLabelText("宠物")).toHaveValue("pet-bravo");
  });

  it("updates the selected pet when the external selection changes", () => {
    const { rerender } = render(
      <RecordForm initialPetId="pet-alpha" pets={fixturePets} onSubmit={vi.fn()} />,
    );

    rerender(<RecordForm initialPetId="pet-bravo" pets={fixturePets} onSubmit={vi.fn()} />);

    expect(screen.getByLabelText("宠物")).toHaveValue("pet-bravo");
  });

  it("preserves entered values when submit fails", async () => {
    const user = userEvent.setup();
    const handleSubmit = vi.fn(async () => {
      throw new Error("Connection lost while saving the record.");
    });

    render(<RecordForm pets={fixturePets} onSubmit={handleSubmit} />);

    await user.clear(screen.getByLabelText("记录日期"));
    await user.type(screen.getByLabelText("记录日期"), "2026-03-06");
    await user.type(screen.getByLabelText("体重（kg）"), "4.9");
    await user.type(screen.getByLabelText("备注"), "Needs retry");
    await user.click(screen.getByRole("button", { name: "保存记录" }));

    await waitFor(() => {
      expect(handleSubmit).toHaveBeenCalledWith({
        note: "Needs retry",
        petId: "pet-alpha",
        recordedOn: "2026-03-06",
        weight: 4.9,
      });
    });
    expect(screen.getByLabelText("记录日期")).toHaveValue("2026-03-06");
    expect(screen.getByLabelText("体重（kg）")).toHaveValue(4.9);
    expect(screen.getByLabelText("备注")).toHaveValue("Needs retry");
  });

  it("adds a local record from the dashboard and refreshes the selected pet summary", async () => {
    const user = userEvent.setup();

    render(<DashboardPage pets={fixturePets} records={fixtureWeightRecords} />);

    const form = screen.getByRole("form", { name: "快速记录表单" });

    expect(within(form).getByText("快速记录")).toBeInTheDocument();

    await user.clear(within(form).getByLabelText("记录日期"));
    await user.type(within(form).getByLabelText("记录日期"), "2026-03-04");
    await user.type(within(form).getByLabelText("体重（kg）"), "4.6");
    await user.type(within(form).getByLabelText("备注"), "Evening check");
    await user.click(within(form).getByRole("button", { name: "保存记录" }));

    expect((await screen.findAllByText("4.6 kg")).length).toBeGreaterThan(0);
    expect(screen.getByText("最近记录于 2026-03-04")).toBeInTheDocument();
    expect(within(form).getByLabelText("体重（kg）")).toHaveValue(null);
    expect(within(form).getByLabelText("备注")).toHaveValue("");
    expect(
      screen.getByText("保存后，最新体重会立即同步到这个家庭共享看板。"),
    ).toBeInTheDocument();
  });

  it("prefers refetched incoming records over matching local overlays", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <DashboardPage pets={fixturePets} records={fixtureWeightRecords} />,
    );

    const form = screen.getByRole("form", { name: "快速记录表单" });

    await user.clear(within(form).getByLabelText("记录日期"));
    await user.type(within(form).getByLabelText("记录日期"), "2026-03-04");
    await user.type(within(form).getByLabelText("体重（kg）"), "4.6");
    await user.click(within(form).getByRole("button", { name: "保存记录" }));

    expect((await screen.findAllByText("4.6 kg")).length).toBeGreaterThan(0);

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

    expect((await screen.findAllByText("4.7 kg")).length).toBeGreaterThan(0);
    expect(screen.queryByText("4.6 kg")).not.toBeInTheDocument();
  });
});
