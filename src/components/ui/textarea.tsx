import { forwardRef, type TextareaHTMLAttributes } from "react";

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement>;

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea({ className, rows = 4, ...props }, ref) {
    const classes = ["ui-textarea", className].filter(Boolean).join(" ");

    return <textarea className={classes} ref={ref} rows={rows} {...props} />;
  },
);
