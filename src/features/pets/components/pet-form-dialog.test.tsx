import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { fixturePets, fixtureWeightRecords } from "../../../test/fixtures";
import { DashboardPage } from "../../dashboard/dashboard-page";
import { PetFormDialog } from "./pet-form-dialog";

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

describe("PetFormDialog", () => {
  it("requires a pet name before submit", async () => {
    const user = userEvent.setup();
    const handleSubmit = vi.fn();

    render(<PetFormDialog isOpen onOpenChange={vi.fn()} onSubmit={handleSubmit} />);

    await user.click(screen.getByRole("button", { name: "保存宠物" }));

    expect(screen.getByText("请输入宠物名字。")).toBeInTheDocument();
    expect(handleSubmit).not.toHaveBeenCalled();
  });

  it("awaits async submit success before closing the dialog", async () => {
    const user = userEvent.setup();
    const handleOpenChange = vi.fn();
    const outsideButton = document.createElement("button");

    outsideButton.textContent = "Outside action";
    document.body.appendChild(outsideButton);
    outsideButton.focus();

    let resolveSubmit: (() => void) | null = null;
    const handleSubmit = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveSubmit = resolve;
        }),
    );

    render(
      <PetFormDialog isOpen onOpenChange={handleOpenChange} onSubmit={handleSubmit} />,
    );

    await user.type(screen.getByLabelText("宠物名字"), "Mochi");
    await user.click(screen.getByRole("button", { name: "保存宠物" }));

    expect(handleSubmit).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("保存中...")).toBeInTheDocument();
    expect(handleOpenChange).not.toHaveBeenCalled();
    expect(outsideButton).not.toHaveFocus();

    const finishSubmit: () => void =
      resolveSubmit ??
      (() => {
        throw new Error("Expected deferred submit resolver to be captured.");
      });

    finishSubmit();
    await screen.findByRole("button", { name: "保存宠物" });
    expect(handleOpenChange).toHaveBeenCalledWith(false);
    outsideButton.remove();
  });

  it("stays open and surfaces submit errors when async submit fails", async () => {
    const user = userEvent.setup();
    const handleSubmit = vi.fn(async () => {
      throw new Error("Unable to save pet.");
    });

    render(<PetFormDialog isOpen onOpenChange={vi.fn()} onSubmit={handleSubmit} />);

    await user.type(screen.getByLabelText("宠物名字"), "Mochi");
    await user.click(screen.getByRole("button", { name: "保存宠物" }));

    expect(await screen.findByText("Unable to save pet.")).toBeInTheDocument();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("connects dialog semantics and moves focus into the dialog", () => {
    render(<PetFormDialog isOpen onOpenChange={vi.fn()} onSubmit={vi.fn()} />);

    const dialog = screen.getByRole("dialog");
    const title = screen.getByRole("heading", { name: "添加宠物" });
    const description = screen.getByText(
      "添加一只新的宠物，之后就可以开始记录体重。",
    );

    expect(dialog).toHaveAttribute("aria-labelledby", title.id);
    expect(dialog).toHaveAttribute("aria-describedby", description.id);
    expect(screen.getByRole("button", { name: "关闭对话框" })).toHaveFocus();
  });

  it("opens add and edit flows from the dashboard when pets already exist", async () => {
    const user = userEvent.setup();
    const originalPets = fixturePets.map((pet) => ({ ...pet }));
    const { rerender } = render(
      <DashboardPage pets={originalPets} records={fixtureWeightRecords} />,
    );

    await user.click(screen.getByRole("button", { name: "编辑当前宠物" }));

    expect(screen.getByRole("heading", { name: "编辑 Mochi" })).toBeInTheDocument();
    expect(screen.getByLabelText("宠物名字")).toHaveValue("Mochi");

    await user.clear(screen.getByLabelText("宠物名字"));
    await user.type(screen.getByLabelText("宠物名字"), "Mochi Updated");
    await user.click(screen.getByRole("button", { name: "保存修改" }));

    expect(screen.getByRole("heading", { name: "Mochi Updated" })).toBeInTheDocument();

    rerender(
      <DashboardPage
        pets={fixturePets.map((pet) => ({ ...pet }))}
        records={fixtureWeightRecords}
      />,
    );

    expect(screen.getByRole("heading", { name: "Mochi Updated" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "添加宠物" }));

    expect(screen.getByRole("heading", { name: "添加宠物" })).toBeInTheDocument();
    expect(screen.getByLabelText("宠物名字")).toHaveValue("");
  });
});
