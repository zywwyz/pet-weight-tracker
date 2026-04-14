import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Card } from "../../../components/ui/card";
import type { OverallTrendRow } from "../../../lib/chart";
import type { Pet } from "../../../types";

const SERIES_COLORS = ["#0f766e", "#c2410c", "#1d4ed8", "#b45309", "#be123c"];

type OverallTrendChartProps = {
  pets: Pet[];
  rows: OverallTrendRow[];
};

export function OverallTrendChart({ pets, rows }: OverallTrendChartProps) {
  const chartData = rows.map((row) => ({
    recordedOn: row.recordedOn,
    ...row.series,
  }));

  return (
    <Card className="overall-trend-chart">
      <div className="overall-trend-chart__header">
        <div>
          <p className="overall-trend-chart__eyebrow">总览</p>
          <h2 className="overall-trend-chart__title">全部宠物体重变化</h2>
          <p className="overall-trend-chart__description">
            在一张图里快速看清家里所有宠物最近的体重变化。
          </p>
        </div>
        <ul aria-label="总览图图例" className="overall-trend-chart__legend-list">
          {pets.map((pet, index) => (
            <li className="overall-trend-chart__legend-item" key={pet.id}>
              <span
                aria-hidden="true"
                className="overall-trend-chart__legend-swatch"
                style={{ backgroundColor: SERIES_COLORS[index % SERIES_COLORS.length] }}
              />
              <span>{pet.name}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="overall-trend-chart__canvas" aria-label="全部宠物趋势图">
        <ResponsiveContainer height="100%" minWidth={280} width="100%">
          <LineChart
            data={chartData}
            margin={{ top: 16, right: 16, bottom: 8, left: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="recordedOn" />
            <YAxis unit=" kg" />
            <Tooltip />
            {pets.map((pet, index) => (
              <Line
                connectNulls={false}
                dot={{ r: 3 }}
                dataKey={pet.id}
                key={pet.id}
                name={pet.name}
                stroke={SERIES_COLORS[index % SERIES_COLORS.length]}
                strokeWidth={2}
                type="monotone"
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>

      <ul aria-label="Overview trend points" className="sr-only">
        {rows.map((row) => (
          <li key={row.recordedOn}>
            {row.recordedOn}:{" "}
            {pets
              .map((pet) => {
                const weight = row.series[pet.id];

                return weight == null ? `${pet.name} 暂无记录` : `${pet.name} ${weight} kg`;
              })
              .join(", ")}
          </li>
        ))}
      </ul>
    </Card>
  );
}
