import type { PropsWithChildren, ReactNode } from "react";
import { useEffect, useId, useRef } from "react";

import { Card } from "./card";

type DialogProps = PropsWithChildren<{
  description?: string;
  isOpen: boolean;
  onClose: () => void;
  title: string;
  footer?: ReactNode;
  footerClassName?: string;
  isDismissDisabled?: boolean;
}>;

export function Dialog({
  children,
  description,
  footer,
  footerClassName,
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
    >
      <Card className="ui-dialog__panel" onClick={(event) => event.stopPropagation()}>
        <div
          className="ui-dialog__header"
        >
          <div className="ui-dialog__title-group">
            <h2 className="ui-dialog__title" id={titleId}>
              {title}
            </h2>
            {description ? (
              <p className="ui-dialog__description" id={descriptionId}>
                {description}
              </p>
            ) : null}
          </div>
          <button
            aria-label="关闭对话框"
            className="ui-button ui-button--ghost"
            disabled={isDismissDisabled}
            onClick={onClose}
            ref={closeButtonRef}
            type="button"
          >
            关闭
          </button>
        </div>

        <div className="ui-dialog__body">{children}</div>

        {footer ? <div className={footerClassName ?? "ui-dialog__footer"}>{footer}</div> : null}
      </Card>
    </div>
  );
}
