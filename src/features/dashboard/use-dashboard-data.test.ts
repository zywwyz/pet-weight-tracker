import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createElement, useEffect } from "react";
import { describe, expect, it, vi } from "vitest";

import { fixturePets, fixtureWeightRecords } from "../../test/fixtures";
import type { Pet, WeightRecord } from "../../types";
import {
  mapPetRow,
  mapWeightRecordRow,
  reconcileOptimisticRecords,
  resolveSelectedPetId,
  useDashboardData,
  type DashboardDataClient,
  type DashboardPetRow,
  type DashboardWeightRecordRow,
} from "./use-dashboard-data";

vi.mock("../auth/use-admin-auth", () => ({
  useAdminAuth: () => ({
    authState: {
      currentUid: "admin-user",
      isAdmin: true,
      isLoading: false,
      status: "admin",
    },
    requestCode: vi.fn(),
    signIn: vi.fn(),
    signOut: vi.fn(),
  }),
}));

import { DashboardPage } from "./dashboard-page";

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

function createClient(overrides: Partial<DashboardDataClient> = {}): DashboardDataClient {
  return {
    createPet: vi.fn(async ({ name, photoUrl }) => ({
      archived_at: null,
      created_at: "2026-03-05T09:00:00.000Z",
      id: "pet-created",
      name,
      photo_url: photoUrl,
    })),
    createWeightRecord: vi.fn(async ({ note, petId, recordedOn, weight }) => ({
      created_at: "2026-03-06T08:00:00.000Z",
      id: "record-created",
      note,
      pet_id: petId,
      recorded_on: recordedOn,
      weight,
    })),
    listPets: vi.fn(async () =>
      fixturePets.map((pet) => ({
        archived_at: pet.archivedAt,
        created_at: pet.createdAt,
        id: pet.id,
        name: pet.name,
        photo_url: pet.photoUrl,
      })),
    ),
    listWeightRecords: vi.fn(async () =>
      fixtureWeightRecords.map((record) => ({
        created_at: record.createdAt,
        id: record.id,
        note: record.note,
        pet_id: record.petId,
        recorded_on: record.recordedOn,
        weight: record.weight,
      })),
    ),
    removePetAvatar: vi.fn(async () => {}),
    updatePet: vi.fn(async ({ id, name, photoUrl }) => ({
      archived_at: null,
      created_at: "2026-03-01T09:00:00.000Z",
      id,
      name,
      photo_url: photoUrl,
    })),
    uploadPetAvatar: vi.fn(async () => ({
      path: "avatars/uploaded.png",
      publicUrl: "https://cdn.example.test/uploaded.png",
    })),
    ...overrides,
  };
}

function HookHarness({
  client,
  isAdmin = true,
  pets,
  records,
  onRender,
}: {
  client: DashboardDataClient;
  isAdmin?: boolean;
  pets?: Pet[];
  records?: WeightRecord[];
  onRender?: (snapshot: { errorMessage: string | null; recordCount: number }) => void;
}) {
  const dashboardData = useDashboardData({
    client,
    isAdmin,
    pets,
    records,
  });

  useEffect(() => {
    onRender?.({
      errorMessage: dashboardData.errorMessage,
      recordCount: dashboardData.records.length,
    });
  }, [dashboardData.errorMessage, dashboardData.records.length, onRender]);

  return createElement(
    "div",
    null,
    createElement(
      "button",
      {
        onClick: () => {
          void dashboardData
            .createPet({
              avatarFile: new File(["avatar"], "avatar.png", { type: "image/png" }),
              name: "Nimbus",
            })
            .catch(() => undefined);
        },
        type: "button",
      },
      "Trigger create pet",
    ),
    createElement(
      "button",
      {
        onClick: () => {
          void dashboardData
            .createRecord({
              note: "Remote create",
              petId: "pet-alpha",
              recordedOn: "2026-03-06",
              weight: 4.9,
            })
            .catch(() => undefined);
        },
        type: "button",
      },
      "Trigger create record",
    ),
    createElement(
      "button",
      {
        onClick: () => {
          void dashboardData
            .updatePet({
              avatarFile: new File(["avatar"], "updated.png", { type: "image/png" }),
              currentPhotoUrl: null,
              id: "pet-alpha",
              name: "Mochi Updated",
            })
            .catch(() => undefined);
        },
        type: "button",
      },
      "Trigger update pet",
    ),
    createElement(
      "ul",
      { "data-testid": "pet-list" },
      ...dashboardData.pets.map((pet) =>
        createElement("li", { key: pet.id }, `${pet.id}:${pet.name}`),
      ),
    ),
    createElement(
      "div",
      { "data-testid": "dashboard-error" },
      dashboardData.errorMessage ?? "",
    ),
    createElement(
      "ul",
      { "data-testid": "record-list" },
      ...dashboardData.records.map((record) =>
        createElement("li", { key: record.id }, record.id),
      ),
    ),
  );
}

describe("dashboard data helpers", () => {
  it("maps Supabase pet rows into app pets", () => {
    const row: DashboardPetRow = {
      archived_at: null,
      created_at: "2026-03-01T09:00:00.000Z",
      id: "pet-alpha",
      name: "Mochi",
      photo_url: "https://cdn.example.test/mochi.png",
    };

    expect(mapPetRow(row)).toEqual({
      archivedAt: null,
      createdAt: "2026-03-01T09:00:00.000Z",
      id: "pet-alpha",
      name: "Mochi",
      photoUrl: "https://cdn.example.test/mochi.png",
    });
  });

  it("maps Supabase record rows into app records and normalizes numeric fields", () => {
    const row: DashboardWeightRecordRow = {
      created_at: "2026-03-03T10:00:00.000Z",
      id: "record-3",
      note: null,
      pet_id: "pet-alpha",
      recorded_on: "2026-03-03",
      weight: "4.30",
    };

    expect(mapWeightRecordRow(row)).toEqual({
      createdAt: "2026-03-03T10:00:00.000Z",
      id: "record-3",
      note: "",
      petId: "pet-alpha",
      recordedOn: "2026-03-03",
      weight: 4.3,
    });
  });

  it("keeps the selected pet when it still exists and otherwise falls back safely", () => {
    const pets: Pet[] = [
      {
        archivedAt: null,
        createdAt: "2026-03-01T09:00:00.000Z",
        id: "pet-alpha",
        name: "Mochi",
        photoUrl: null,
      },
      {
        archivedAt: null,
        createdAt: "2026-03-01T09:00:00.000Z",
        id: "pet-bravo",
        name: "Pumpkin",
        photoUrl: null,
      },
    ];

    expect(resolveSelectedPetId("pet-bravo", pets)).toBe("pet-bravo");
    expect(resolveSelectedPetId("pet-charlie", pets)).toBe("pet-alpha");
    expect(resolveSelectedPetId(null, pets)).toBe("pet-alpha");
    expect(resolveSelectedPetId("pet-alpha", [])).toBeNull();
  });

  it("reconciles optimistic local records against newly fetched canonical records", () => {
    const localRecords: WeightRecord[] = [
      {
        createdAt: "9999-12-31T23:59:59.000Z",
        id: "local-record-morning",
        note: "Morning follow-up",
        petId: "pet-alpha",
        recordedOn: "2026-03-04",
        weight: 4.4,
      },
      {
        createdAt: "9999-12-31T23:59:59.001Z",
        id: "local-record-evening",
        note: "Evening draft",
        petId: "pet-alpha",
        recordedOn: "2026-03-04",
        weight: 4.5,
      },
    ];
    const previousIncomingCounts = new Map<string, number>();
    const incomingRecords: WeightRecord[] = [
      {
        createdAt: "2026-03-04T12:00:00.000Z",
        id: "record-4",
        note: "Evening synced",
        petId: "pet-alpha",
        recordedOn: "2026-03-04",
        weight: 4.5,
      },
    ];

    const result = reconcileOptimisticRecords(
      localRecords,
      incomingRecords,
      previousIncomingCounts,
    );

    expect(result.localRecords).toEqual([
      {
        createdAt: "9999-12-31T23:59:59.000Z",
        id: "local-record-morning",
        note: "Morning follow-up",
        petId: "pet-alpha",
        recordedOn: "2026-03-04",
        weight: 4.4,
      },
    ]);
    expect(result.incomingCounts.get("pet-alpha::2026-03-04::4.5::Evening synced")).toBe(1);
  });

  it("shows a record save error message in the dashboard flow when the mutation fails", async () => {
    const user = userEvent.setup();
    const unhandledRejections: unknown[] = [];
    const client = createClient({
      createWeightRecord: vi.fn(async () => {
        throw new Error("Connection lost while saving the record.");
      }),
    });
    const handleUnhandledRejection = (reason: unknown) => {
      unhandledRejections.push(reason);
    };

    process.on("unhandledRejection", handleUnhandledRejection);

    try {
      render(createElement(DashboardPage, { dataClient: client }));

      const form = await screen.findByRole("form", { name: "快速记录表单" });

      await user.clear(within(form).getByLabelText("记录日期"));
      await user.type(within(form).getByLabelText("记录日期"), "2026-03-06");
      await user.type(within(form).getByLabelText("体重（kg）"), "4.9");
      await user.type(within(form).getByLabelText("备注"), "Needs retry");
      await user.click(within(form).getByRole("button", { name: "保存记录" }));

      expect(
        await screen.findByText(
          "保存记录失败。Connection lost while saving the record.",
        ),
      ).toBeInTheDocument();
      expect(within(form).getByLabelText("记录日期")).toHaveValue("2026-03-06");
      expect(within(form).getByLabelText("体重（kg）")).toHaveValue(4.9);
      expect(within(form).getByLabelText("备注")).toHaveValue("Needs retry");
      expect(client.createWeightRecord).toHaveBeenCalledTimes(1);
      await waitFor(() => {
        expect(unhandledRejections).toHaveLength(0);
      });
    } finally {
      process.off("unhandledRejection", handleUnhandledRejection);
    }
  });

  it("rejects createPet for non-admin users without mutating local state", async () => {
    const user = userEvent.setup();
    const client = createClient();

    render(
      createElement(HookHarness, {
        client,
        isAdmin: false,
        pets: fixturePets,
        records: fixtureWeightRecords,
      }),
    );

    await screen.findByText("record-3");
    await user.click(screen.getByRole("button", { name: "Trigger create pet" }));

    await waitFor(() => {
      expect(screen.getByTestId("dashboard-error")).toHaveTextContent("当前账号没有编辑权限");
    });
    expect(client.createPet).not.toHaveBeenCalled();
    expect(screen.getByTestId("pet-list")).toHaveTextContent("pet-alpha:Mochi");
    expect(screen.getByTestId("pet-list")).toHaveTextContent("pet-bravo:Pumpkin");
  });

  it("rejects createRecord for non-admin users without adding an optimistic record", async () => {
    const user = userEvent.setup();
    const client = createClient();

    render(
      createElement(HookHarness, {
        client,
        isAdmin: false,
        pets: fixturePets,
        records: fixtureWeightRecords,
      }),
    );

    await screen.findByText("record-3");
    await user.click(screen.getByRole("button", { name: "Trigger create record" }));

    await waitFor(() => {
      expect(screen.getByTestId("dashboard-error")).toHaveTextContent("当前账号没有编辑权限");
    });
    expect(client.createWeightRecord).not.toHaveBeenCalled();
    expect(screen.getByTestId("record-list").querySelectorAll("li")).toHaveLength(3);
  });

  it("rejects updatePet for non-admin users without changing the optimistic pet view", async () => {
    const user = userEvent.setup();
    const client = createClient();

    render(
      createElement(HookHarness, {
        client,
        isAdmin: false,
        pets: fixturePets,
        records: fixtureWeightRecords,
      }),
    );

    await screen.findByText("record-3");
    await user.click(screen.getByRole("button", { name: "Trigger update pet" }));

    await waitFor(() => {
      expect(screen.getByTestId("dashboard-error")).toHaveTextContent("当前账号没有编辑权限");
    });
    expect(client.updatePet).not.toHaveBeenCalled();
    expect(screen.getByTestId("pet-list")).toHaveTextContent("pet-alpha:Mochi");
    expect(screen.getByTestId("pet-list")).not.toHaveTextContent("Mochi Updated");
  });

  it("cleans up an uploaded avatar when pet creation fails after the upload succeeds", async () => {
    const user = userEvent.setup();
    const client = createClient({
      createPet: vi.fn(async () => {
        throw new Error("Insert failed");
      }),
      removePetAvatar: vi.fn(async () => {}),
      uploadPetAvatar: vi.fn(async () => ({
        path: "avatars/nimbus.png",
        publicUrl: "https://cdn.example.test/nimbus.png",
      })),
    });

    render(createElement(HookHarness, { client }));

    await screen.findByText("record-3");
    await user.click(screen.getByRole("button", { name: "Trigger create pet" }));

    await waitFor(() => {
      expect(client.removePetAvatar).toHaveBeenCalledWith("avatars/nimbus.png");
    });
    expect(client.createPet).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("pet-list")).toHaveTextContent("pet-alpha:Mochi");
    expect(screen.getByTestId("pet-list")).toHaveTextContent("pet-bravo:Pumpkin");
    expect(screen.getByTestId("pet-list")).not.toHaveTextContent("pet-created:Nimbus");
  });

  it("cleans up an uploaded avatar when pet update fails after the upload succeeds", async () => {
    const user = userEvent.setup();
    const client = createClient({
      removePetAvatar: vi.fn(async () => {}),
      updatePet: vi.fn(async () => {
        throw new Error("Update failed");
      }),
      uploadPetAvatar: vi.fn(async () => ({
        path: "avatars/mochi-updated.png",
        publicUrl: "https://cdn.example.test/mochi-updated.png",
      })),
    });

    render(createElement(HookHarness, { client }));

    await screen.findByText("record-3");
    await user.click(screen.getByRole("button", { name: "Trigger update pet" }));

    await waitFor(() => {
      expect(client.removePetAvatar).toHaveBeenCalledWith("avatars/mochi-updated.png");
    });
    expect(client.updatePet).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("pet-list")).toHaveTextContent("pet-alpha:Mochi");
    expect(screen.getByTestId("pet-list")).not.toHaveTextContent("Mochi Updated");
  });

  it("rolls back the optimistic record when saving fails", async () => {
    const user = userEvent.setup();
    const client = createClient({
      createWeightRecord: vi.fn(async () => {
        throw new Error("Insert failed");
      }),
    });

    render(
      createElement(HookHarness, {
        client,
      }),
    );

    await screen.findByText("record-3");
    await user.click(screen.getByRole("button", { name: "Trigger create record" }));

    await waitFor(() => {
      expect(screen.getByTestId("dashboard-error")).toHaveTextContent(
        "保存记录失败。Insert failed",
      );
    });
    expect(client.createWeightRecord).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("record-list").querySelectorAll("li")).toHaveLength(3);
    expect(screen.queryByText(/^local-record-/)).not.toBeInTheDocument();
  });

  it("replaces the optimistic record with the canonical record without rendering a duplicate count", async () => {
    const user = userEvent.setup();
    const renderCounts: number[] = [];
    const client = createClient({
      createWeightRecord: vi.fn(
        async ({ note, petId, recordedOn, weight }) =>
          await Promise.resolve({
            created_at: "2026-03-06T09:00:00.000Z",
            id: "record-synced",
            note,
            pet_id: petId,
            recorded_on: recordedOn,
            weight,
          }),
      ),
    });

    render(
      createElement(HookHarness, {
        client,
        onRender: ({ recordCount }: { recordCount: number }) => {
          renderCounts.push(recordCount);
        },
      }),
    );

    await screen.findByText("record-3");
    await user.click(screen.getByRole("button", { name: "Trigger create record" }));

    await waitFor(() => {
      expect(screen.getByText("record-synced")).toBeInTheDocument();
    });

    expect(Math.max(...renderCounts)).toBe(4);
  });
});
