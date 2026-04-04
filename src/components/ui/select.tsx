import { forwardRef, type SelectHTMLAttributes } from "react";

type SelectProps = SelectHTMLAttributes<HTMLSelectElement>;

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { className, ...props },
  ref,
) {
  const classes = ["ui-input", className].filter(Boolean).join(" ");

  return <select className={classes} ref={ref} {...props} />;
});
