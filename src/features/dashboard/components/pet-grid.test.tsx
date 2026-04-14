import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { summarizePetWeights } from "../../../lib/chart";
import { fixturePets, fixtureWeightRecords } from "../../../test/fixtures";
import { PetGrid } from "./pet-grid";

describe("PetGrid", () => {
  it("renders pet summaries as a single-select radio group and notifies when a pet is selected", async () => {
    const user = userEvent.setup();
    const handleSelect = vi.fn();
    const summaries = fixturePets.map((pet) => ({
      pet,
      summary: summarizePetWeights(pet.id, fixtureWeightRecords),
    }));

    render(
      <PetGrid pets={summaries} onSelect={handleSelect} selectedPetId="pet-alpha" />,
    );

    expect(screen.getByRole("heading", { name: "Mochi" })).toBeInTheDocument();
    expect(screen.getByText("4.3 kg")).toBeInTheDocument();
    expect(screen.getByText("最近记录于 2026-03-03")).toBeInTheDocument();
    expect(screen.getByText("比上次增加 0.2 kg")).toBeInTheDocument();

    expect(screen.getByRole("heading", { name: "Pumpkin" })).toBeInTheDocument();
    expect(screen.getByText("6.8 kg")).toBeInTheDocument();
    expect(screen.getByText("已记录首次称重")).toBeInTheDocument();

    const selectedPet = screen.getByRole("radio", { name: /mochi/i });
    const otherPet = screen.getByRole("radio", { name: /pumpkin/i });

    expect(selectedPet).toBeChecked();
    expect(otherPet).not.toBeChecked();

    await user.tab();

    expect(selectedPet).toHaveFocus();

    await user.click(otherPet);

    expect(handleSelect).toHaveBeenCalledWith("pet-bravo");
  });
});
