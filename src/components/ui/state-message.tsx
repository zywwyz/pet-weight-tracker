import type { ReactNode } from "react";

import { Card } from "./card";

type StateMessageProps = {
  title: string;
  description: string;
  action?: ReactNode;
  tone?: "default" | "loading";
};

export function StateMessage({
  title,
  description,
  action,
  tone = "default",
}: StateMessageProps) {
  return (
    <Card className={`state-message state-message--${tone}`}>
      <div className="state-message__content">
        <p className="state-message__eyebrow">
          {tone === "loading" ? "加载中" : "看板"}
        </p>
        <h2 className="state-message__title">{title}</h2>
        <p className="state-message__description">{description}</p>
      </div>
      {action ? <div className="state-message__action">{action}</div> : null}
    </Card>
  );
}
