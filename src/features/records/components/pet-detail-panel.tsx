import { Card } from "../../../components/ui/card";
import type { PetWeightSummary } from "../../../lib/chart";
import { formatWeight, formatWeightDelta } from "../../../lib/utils";
import type { Pet, WeightRecord } from "../../../types";
import { PetTrendChart } from "./pet-trend-chart";
import { RecordHistory } from "./record-history";

type PetDetailPanelProps = {
  pet: Pet | null;
  records: WeightRecord[];
  summary: PetWeightSummary | null;
};

function getSummaryText(summary: PetWeightSummary | null) {
  if (summary?.latestWeight == null) {
    return "还没有称重记录";
  }

  if (summary.deltaFromPrevious == null) {
    return "已记录首次称重";
  }

  if (summary.deltaFromPrevious === 0) {
    return "和上次相比没有变化";
  }

  return summary.deltaFromPrevious > 0
    ? `比上次增加 ${formatWeightDelta(summary.deltaFromPrevious).replace("+", "")}`
    : `比上次减少 ${formatWeightDelta(Math.abs(summary.deltaFromPrevious))}`;
}

export function PetDetailPanel({ pet, records, summary }: PetDetailPanelProps) {
  if (pet == null) {
    return null;
  }

  const avatarLabel = pet.name.trim().charAt(0).toUpperCase() || "?";

  return (
    <section aria-label="当前宠物详情" className="pet-detail-section">
      <Card className="pet-detail-panel">
        <div className="pet-detail-panel__header">
          <div className="pet-detail-panel__identity">
            <div className="pet-detail-panel__avatar" aria-hidden="true">
              {pet.photoUrl ? (
                <img alt="" className="pet-detail-panel__avatar-image" src={pet.photoUrl} />
              ) : (
                <span className="pet-detail-panel__avatar-fallback">{avatarLabel}</span>
              )}
            </div>
            <div className="pet-detail-panel__copy">
              <p className="pet-detail-panel__eyebrow">当前宠物</p>
              <h2 className="pet-detail-panel__title">{pet.name} 的详情</h2>
            </div>
          </div>
          <p className="pet-detail-panel__description">
            这里会显示 {pet.name} 最近的体重趋势和历史记录。
          </p>
          <dl className="pet-detail-panel__stats">
            <div>
              <dt>最新体重</dt>
              <dd>
                {summary?.latestWeight == null ? "还没有记录" : formatWeight(summary.latestWeight)}
              </dd>
            </div>
            <div>
              <dt>最近称重</dt>
              <dd>{summary?.latestRecordedOn ?? "还没有记录"}</dd>
            </div>
            <div>
              <dt>状态</dt>
              <dd>{getSummaryText(summary)}</dd>
            </div>
          </dl>
        </div>
      </Card>

      <div className="pet-detail-section__content">
        <PetTrendChart petName={pet.name} records={records} />
        <RecordHistory records={records} />
      </div>
    </section>
  );
}
