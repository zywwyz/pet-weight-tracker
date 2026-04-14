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
            先看最近变化，再立刻记录今天的体重，把高频操作留在首屏里。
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
