import type { PropsWithChildren, ReactNode } from "react";
import { useEffect, useId, useRef } from "react";

import { Card } from "./card";

type DialogProps = PropsWithChildren<{
  description?: string;
  isOpen: boolean;
  onClose: () => void;
  title: string;
  footer?: ReactNode;
  isDismissDisabled?: boolean;
}>;

export function Dialog({
  children,
  description,
  footer,
  isOpen,
  isDismissDisabled = false,
  onClose,
  title,
}: DialogProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const dismissDisabledRef = useRef(isDismissDisabled);
  const lastFocusedElementRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    dismissDisabledRef.current = isDismissDisabled;
  }, [isDismissDisabled]);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    lastFocusedElementRef.current = document.activeElement as HTMLElement | null;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !dismissDisabledRef.current) {
        onCloseRef.current();
      }
    };

    window.addEventListener("keydown", handleEscape);
    closeButtonRef.current?.focus();

    return () => {
      window.removeEventListener("keydown", handleEscape);
      lastFocusedElementRef.current?.focus();
    };
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      aria-describedby={description ? descriptionId : undefined}
      aria-labelledby={titleId}
      aria-modal="true"
      className="ui-dialog"
      onClick={() => {
        if (!isDismissDisabled) {
          onClose();
        }
      }}
      role="dialog"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 10,
        display: "grid",
        placeItems: "center",
        padding: "1.5rem",
        backgroundColor: "rgba(28, 36, 48, 0.32)",
      }}
    >
      <Card
        className="ui-dialog__panel"
        onClick={(event) => event.stopPropagation()}
        style={{
          width: "min(100%, 36rem)",
          padding: "1.5rem",
          display: "grid",
          gap: "1rem",
        }}
      >
        <div
          className="ui-dialog__header"
          style={{ display: "flex", justifyContent: "space-between", gap: "1rem" }}
        >
          <div>
            <h2 id={titleId} style={{ margin: 0 }}>
              {title}
            </h2>
            {description ? (
              <p id={descriptionId} style={{ margin: "0.35rem 0 0", color: "#52606b" }}>
                {description}
              </p>
            ) : null}
          </div>
          <button
            aria-label="Close dialog"
            className="ui-button ui-button--ghost"
            disabled={isDismissDisabled}
            onClick={onClose}
            ref={closeButtonRef}
            type="button"
          >
            Close
          </button>
        </div>

        <div className="ui-dialog__body">{children}</div>

        {footer ? <div className="ui-dialog__footer">{footer}</div> : null}
      </Card>
    </div>
  );
}
