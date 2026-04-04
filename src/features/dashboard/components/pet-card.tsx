import { useId } from "react";

import type { PetWeightSummary } from "../../../lib/chart";
import type { Pet } from "../../../types";

type PetCardProps = {
  pet: Pet;
  summary: PetWeightSummary;
  isSelected?: boolean;
  onSelect?: (petId: string) => void;
};

function formatWeight(weight: number | null) {
  return weight == null ? "还没有称重记录" : `${weight.toFixed(1)} kg`;
}

function formatDelta(delta: number | null) {
  if (delta == null) {
    return "已记录首次称重";
  }

  if (delta === 0) {
    return "与上次相比没有变化";
  }

  const direction = delta > 0 ? "比上次增加" : "比上次减少";

  return `${Math.abs(delta).toFixed(1)} kg，${direction}`;
}

export function PetCard({ pet, summary, isSelected = false, onSelect }: PetCardProps) {
  const inputId = useId();
  const avatarLabel = pet.name.trim().charAt(0).toUpperCase() || "?";

  return (
    <div className="pet-card-shell">
      <input
        checked={isSelected}
        className="pet-card__control sr-only"
        id={inputId}
        name="dashboard-selected-pet"
        onChange={() => onSelect?.(pet.id)}
        type="radio"
      />
      <label
        className={`pet-card${isSelected ? " pet-card--selected" : ""}`}
        htmlFor={inputId}
      >
        <div className="pet-card__header">
          <div className="pet-card__avatar" aria-hidden="true">
            {pet.photoUrl ? (
              <img alt="" className="pet-card__avatar-image" src={pet.photoUrl} />
            ) : (
              <span className="pet-card__avatar-fallback">{avatarLabel}</span>
            )}
          </div>
          <div>
            <p className="pet-card__eyebrow">宠物摘要</p>
            <h2>{pet.name}</h2>
          </div>
        </div>
        <p className="pet-card__weight">{formatWeight(summary.latestWeight)}</p>
        <p className="pet-card__meta">
          {summary.latestRecordedOn == null
            ? "等待首次称重记录"
            : `最近记录于 ${summary.latestRecordedOn}`}
        </p>
        <p className="pet-card__delta">{formatDelta(summary.deltaFromPrevious)}</p>
        <span className="sr-only">查看 {pet.name} 的摘要</span>
      </label>
    </div>
  );
}
