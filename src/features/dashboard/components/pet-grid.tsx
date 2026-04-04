import type { Pet } from "../../../types";
import type { PetWeightSummary } from "../../../lib/chart";

import { PetCard } from "./pet-card";

export type PetGridItem = {
  pet: Pet;
  summary: PetWeightSummary;
};

type PetGridProps = {
  pets: PetGridItem[];
  selectedPetId?: string | null;
  onSelect?: (petId: string) => void;
};

export function PetGrid({ pets, selectedPetId, onSelect }: PetGridProps) {
  return (
    <section aria-label="宠物摘要" className="pet-grid" role="radiogroup">
      {pets.map(({ pet, summary }) => (
        <PetCard
          isSelected={pet.id === selectedPetId}
          key={pet.id}
          onSelect={onSelect}
          pet={pet}
          summary={summary}
        />
      ))}
    </section>
  );
}
