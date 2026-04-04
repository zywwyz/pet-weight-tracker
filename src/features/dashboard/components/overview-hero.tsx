import { Card } from "../../../components/ui/card";

type OverviewHeroProps = {
  petCount: number;
  latestRecordedOn: string | null;
  selectedPetName?: string | null;
};

export function OverviewHero({
  petCount,
  latestRecordedOn,
  selectedPetName,
}: OverviewHeroProps) {
  return (
    <Card className="overview-hero">
      <div className="overview-hero__content">
        <div>
          <p className="overview-hero__eyebrow">家庭宠物看板</p>
          <h1 className="overview-hero__title">家庭宠物体重记录</h1>
          <p className="overview-hero__description">
            记录最近称重，快速发现变化，把每只宠物的共享体重记录集中放在一起。
          </p>
        </div>
        <div className="overview-hero__spotlight">
          <span className="overview-hero__spotlight-label">当前关注</span>
          <strong className="overview-hero__spotlight-value">
            {selectedPetName ?? "请选择一只宠物"}
          </strong>
          <p className="overview-hero__spotlight-copy">
            在下方切换宠物，记录体重并查看各自的变化趋势。
          </p>
        </div>
      </div>
      <dl className="overview-hero__stats">
        <div>
          <dt>已记录宠物</dt>
          <dd>{petCount}</dd>
        </div>
        <div>
          <dt>最近记录</dt>
          <dd>{latestRecordedOn ?? "还没有称重记录"}</dd>
        </div>
        <div>
          <dt>当前查看</dt>
          <dd>{selectedPetName ?? "请选择一只宠物"}</dd>
        </div>
      </dl>
    </Card>
  );
}
