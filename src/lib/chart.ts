import type { Pet, WeightRecord } from "../types";

import { compareIsoDateStrings, roundToDecimalPlaces } from "./utils";

export type OverallTrendRow = {
  recordedOn: string;
  series: Record<string, number | null>;
};

export type PetWeightSummary = {
  latestWeight: number | null;
  previousWeight: number | null;
  deltaFromPrevious: number | null;
  latestRecordedOn: string | null;
};

function sortRecords(records: WeightRecord[]) {
  return [...records].sort((left, right) => {
    const recordedOnComparison = compareIsoDateStrings(
      left.recordedOn,
      right.recordedOn,
    );

    if (recordedOnComparison !== 0) {
      return recordedOnComparison;
    }

    const createdAtComparison = compareIsoDateStrings(
      left.createdAt,
      right.createdAt,
    );

    if (createdAtComparison !== 0) {
      return createdAtComparison;
    }

    return left.id.localeCompare(right.id);
  });
}

function groupLatestRecordPerDay(records: WeightRecord[]) {
  const recordsByDate = new Map<string, WeightRecord>();

  for (const record of sortRecords(records)) {
    recordsByDate.set(record.recordedOn, record);
  }

  return Array.from(recordsByDate.values());
}

export function buildOverallTrendRows(pets: Pet[], records: WeightRecord[]) {
  const dates = Array.from(
    new Set(sortRecords(records).map((record) => record.recordedOn)),
  );
  const recordByPetAndDate = new Map<string, Map<string, WeightRecord>>();

  for (const pet of pets) {
    const petRecords = groupLatestRecordPerDay(
      records.filter((record) => record.petId === pet.id),
    );
    const byDate = new Map<string, WeightRecord>();

    for (const record of petRecords) {
      byDate.set(record.recordedOn, record);
    }

    recordByPetAndDate.set(pet.id, byDate);
  }

  return dates.map((recordedOn) => {
    const series: Record<string, number | null> = {};

    for (const pet of pets) {
      series[pet.id] = recordByPetAndDate.get(pet.id)?.get(recordedOn)?.weight ?? null;
    }

    return { recordedOn, series };
  });
}

export function summarizePetWeights(petId: string, records: WeightRecord[]): PetWeightSummary {
  const sortedPetRecords = groupLatestRecordPerDay(
    records.filter((record) => record.petId === petId),
  );

  if (sortedPetRecords.length === 0) {
    return {
      latestWeight: null,
      previousWeight: null,
      deltaFromPrevious: null,
      latestRecordedOn: null,
    };
  }

  const latestRecord = sortedPetRecords[sortedPetRecords.length - 1];
  const previousRecord =
    sortedPetRecords.length > 1 ? sortedPetRecords[sortedPetRecords.length - 2] : null;

  return {
    latestWeight: latestRecord.weight,
    previousWeight: previousRecord?.weight ?? null,
    deltaFromPrevious:
      previousRecord == null
        ? null
        : roundToDecimalPlaces(latestRecord.weight - previousRecord.weight, 1),
    latestRecordedOn: latestRecord.recordedOn,
  };
}
