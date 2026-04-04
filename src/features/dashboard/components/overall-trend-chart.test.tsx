import { render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it } from "vitest";

import { buildOverallTrendRows } from "../../../lib/chart";
import { fixturePets, fixtureWeightRecords } from "../../../test/fixtures";
import { OverallTrendChart } from "./overall-trend-chart";

beforeAll(() => {
  class ResizeObserverMock {
    constructor(private readonly callback: ResizeObserverCallback) {}

    observe(target: Element) {
      this.callback(
        [
          {
            borderBoxSize: [],
            contentBoxSize: [],
            contentRect: {
              bottom: 260,
              height: 260,
              left: 0,
              right: 720,
              top: 0,
              width: 720,
              x: 0,
              y: 0,
              toJSON: () => ({}),
            },
            devicePixelContentBoxSize: [],
            target,
          } as ResizeObserverEntry,
        ],
        this as unknown as ResizeObserver,
      );
    }
    unobserve() {}
    disconnect() {}
  }

  window.ResizeObserver = ResizeObserverMock as typeof ResizeObserver;
});

describe("OverallTrendChart", () => {
  it("renders a responsive overview chart with named series for each pet", () => {
    const { container } = render(
      <OverallTrendChart
        pets={fixturePets}
        rows={buildOverallTrendRows(fixturePets, fixtureWeightRecords)}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "全部宠物体重变化" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("全部宠物趋势图")).toBeInTheDocument();
    expect(
      container.querySelector(".recharts-responsive-container"),
    ).toBeInTheDocument();

    const seriesList = screen.getByRole("list", { name: "总览图图例" });
    const pointList = screen.getByRole("list", { name: "Overview trend points" });

    expect(seriesList).toHaveTextContent("Mochi");
    expect(seriesList).toHaveTextContent("Pumpkin");
    expect(pointList).toHaveTextContent("2026-03-01");
    expect(pointList).toHaveTextContent("Mochi 4.1 kg");
  });
});
