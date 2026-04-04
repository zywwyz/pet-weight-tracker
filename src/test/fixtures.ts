import type { Pet, WeightRecord } from "../types";

export const fixturePets: Pet[] = [
  {
    id: "pet-alpha",
    name: "Mochi",
    photoUrl: null,
    createdAt: "2026-03-01T09:00:00.000Z",
    archivedAt: null,
  },
  {
    id: "pet-bravo",
    name: "Pumpkin",
    photoUrl: null,
    createdAt: "2026-03-01T09:00:00.000Z",
    archivedAt: null,
  },
];

export const fixtureWeightRecords: WeightRecord[] = [
  {
    id: "record-1",
    petId: "pet-alpha",
    recordedOn: "2026-03-01",
    weight: 4.1,
    note: "Morning check",
    createdAt: "2026-03-01T10:00:00.000Z",
  },
  {
    id: "record-2",
    petId: "pet-bravo",
    recordedOn: "2026-03-01",
    weight: 6.8,
    note: "Morning check",
    createdAt: "2026-03-01T10:05:00.000Z",
  },
  {
    id: "record-3",
    petId: "pet-alpha",
    recordedOn: "2026-03-03",
    weight: 4.3,
    note: "After breakfast",
    createdAt: "2026-03-03T10:00:00.000Z",
  },
];

export const fixtureWeightRecordsWithDuplicateSameDay: WeightRecord[] = [
  {
    id: "record-1",
    petId: "pet-alpha",
    recordedOn: "2026-03-01",
    weight: 4.1,
    note: "Morning check",
    createdAt: "2026-03-01T10:00:00.000Z",
  },
  {
    id: "record-1b",
    petId: "pet-alpha",
    recordedOn: "2026-03-01",
    weight: 4.2,
    note: "Later same day",
    createdAt: "2026-03-01T18:00:00.000Z",
  },
  {
    id: "record-2",
    petId: "pet-bravo",
    recordedOn: "2026-03-01",
    weight: 6.8,
    note: "Morning check",
    createdAt: "2026-03-01T10:05:00.000Z",
  },
  {
    id: "record-3",
    petId: "pet-alpha",
    recordedOn: "2026-03-03",
    weight: 4.3,
    note: "After breakfast",
    createdAt: "2026-03-03T10:00:00.000Z",
  },
];

export const fixtureSingleWeightRecord: WeightRecord[] = [
  {
    id: "record-single",
    petId: "pet-alpha",
    recordedOn: "2026-03-04",
    weight: 4.4,
    note: "Single check",
    createdAt: "2026-03-04T09:00:00.000Z",
  },
];

export const fixtureNoWeightRecords: WeightRecord[] = [];
