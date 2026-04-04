import { Card } from "../../../components/ui/card";
import { formatWeight } from "../../../lib/utils";
import type { WeightRecord } from "../../../types";

type RecordHistoryProps = {
  records: WeightRecord[];
};

function sortRecordsDescending(records: WeightRecord[]) {
  return [...records].sort((left, right) => {
    if (left.recordedOn !== right.recordedOn) {
      return right.recordedOn.localeCompare(left.recordedOn);
    }

    if (left.createdAt !== right.createdAt) {
      return right.createdAt.localeCompare(left.createdAt);
    }

    return right.id.localeCompare(left.id);
  });
}

export function RecordHistory({ records }: RecordHistoryProps) {
  const sortedRecords = sortRecordsDescending(records);

  return (
    <Card className="record-history">
      <div className="record-history__header">
        <p className="record-history__eyebrow">历史</p>
        <h3 className="record-history__title">体重记录</h3>
      </div>

      {sortedRecords.length === 0 ? (
        <p className="record-history__empty">这只宠物还没有称重记录。</p>
      ) : (
        <ol className="record-history__list">
          {sortedRecords.map((record) => (
            <li className="record-history__item" key={record.id}>
              <article className="record-history__entry">
                <strong className="record-history__date">{record.recordedOn}</strong>
                <span className="record-history__weight">
                  体重：{formatWeight(record.weight)}
                </span>
                <span className="record-history__note">
                  {record.note.trim() || "没有备注。"}
                </span>
              </article>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
