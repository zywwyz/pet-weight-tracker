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
import { formatWeight } from "../../../lib/utils";
import type { WeightRecord } from "../../../types";

type PetTrendChartProps = {
  petName: string;
  records: WeightRecord[];
};

function buildDailyTrendRows(records: WeightRecord[]) {
  const latestRecordByDate = new Map<string, WeightRecord>();

  for (const record of [...records].sort((left, right) => {
    if (left.recordedOn !== right.recordedOn) {
      return left.recordedOn.localeCompare(right.recordedOn);
    }

    if (left.createdAt !== right.createdAt) {
      return left.createdAt.localeCompare(right.createdAt);
    }

    return left.id.localeCompare(right.id);
  })) {
    latestRecordByDate.set(record.recordedOn, record);
  }

  return Array.from(latestRecordByDate.values()).map((record) => ({
    recordedOn: record.recordedOn,
    weight: record.weight,
  }));
}

export function PetTrendChart({ petName, records }: PetTrendChartProps) {
  const trendRows = buildDailyTrendRows(records);

  return (
    <Card className="pet-trend-chart">
      <div className="pet-trend-chart__header">
        <p className="pet-trend-chart__eyebrow">趋势</p>
        <h3 className="pet-trend-chart__title">{petName} 的趋势</h3>
        <p className="pet-trend-chart__description">
          每一天只保留当天最后一次称重，方便看整体变化。
        </p>
      </div>

      {trendRows.length === 0 ? (
        <p className="pet-trend-chart__empty">这只宠物还没有称重记录。</p>
      ) : (
        <>
          <div aria-label={`${petName} 的趋势图`} className="pet-trend-chart__canvas">
            <ResponsiveContainer height="100%" minWidth={280} width="100%">
              <LineChart
                data={trendRows}
                margin={{ top: 16, right: 16, bottom: 8, left: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="recordedOn" />
                <YAxis unit=" kg" width={72} />
                <Tooltip formatter={(value: number) => formatWeight(value)} />
                <Line
                  dataKey="weight"
                  dot={{ r: 4 }}
                  name={`${petName} 体重`}
                  stroke="#0f766e"
                  strokeWidth={2}
                  type="monotone"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <ul aria-label={`${petName} 的趋势点`} className="pet-trend-chart__points">
            {trendRows.map((row) => (
              <li key={row.recordedOn}>
                {row.recordedOn}: {formatWeight(row.weight)}
              </li>
            ))}
          </ul>
        </>
      )}
    </Card>
  );
}
