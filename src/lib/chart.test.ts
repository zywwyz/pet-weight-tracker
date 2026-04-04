import { describe, expect, it } from "vitest";

import { buildOverallTrendRows, summarizePetWeights } from "./chart";
import {
  fixtureNoWeightRecords,
  fixturePets as pets,
  fixtureSingleWeightRecord,
  fixtureWeightRecords,
  fixtureWeightRecordsWithDuplicateSameDay,
} from "../test/fixtures";

describe("buildOverallTrendRows", () => {
  it("aligns each pet's weights by recorded date", () => {
    expect(buildOverallTrendRows(pets, fixtureWeightRecords)).toEqual([
      {
        recordedOn: "2026-03-01",
        series: {
          "pet-alpha": 4.1,
          "pet-bravo": 6.8,
        },
      },
      {
        recordedOn: "2026-03-03",
        series: {
          "pet-alpha": 4.3,
          "pet-bravo": null,
        },
      },
    ]);
  });

  it("uses the latest same-day record for each pet", () => {
    expect(
      buildOverallTrendRows(pets, fixtureWeightRecordsWithDuplicateSameDay),
    ).toEqual([
      {
        recordedOn: "2026-03-01",
        series: {
          "pet-alpha": 4.2,
          "pet-bravo": 6.8,
        },
      },
      {
        recordedOn: "2026-03-03",
        series: {
          "pet-alpha": 4.3,
          "pet-bravo": null,
        },
      },
    ]);
  });
});

describe("summarizePetWeights", () => {
  it("returns the latest weight, delta, and recorded date for a pet", () => {
    expect(summarizePetWeights("pet-alpha", fixtureWeightRecords)).toEqual({
      latestWeight: 4.3,
      previousWeight: 4.1,
      deltaFromPrevious: 0.2,
      latestRecordedOn: "2026-03-03",
    });
  });

  it("uses the latest same-day record when summarizing a pet", () => {
    expect(
      summarizePetWeights("pet-alpha", fixtureWeightRecordsWithDuplicateSameDay),
    ).toEqual({
      latestWeight: 4.3,
      previousWeight: 4.2,
      deltaFromPrevious: 0.1,
      latestRecordedOn: "2026-03-03",
    });
  });

  it("returns empty summary values when a pet has no records", () => {
    expect(summarizePetWeights("pet-alpha", fixtureNoWeightRecords)).toEqual({
      latestWeight: null,
      previousWeight: null,
      deltaFromPrevious: null,
      latestRecordedOn: null,
    });
  });

  it("returns a single-record summary without a delta", () => {
    expect(summarizePetWeights("pet-alpha", fixtureSingleWeightRecord)).toEqual({
      latestWeight: 4.4,
      previousWeight: null,
      deltaFromPrevious: null,
      latestRecordedOn: "2026-03-04",
    });
  });
});
