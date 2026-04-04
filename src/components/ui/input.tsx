import { forwardRef, type InputHTMLAttributes } from "react";

type InputProps = InputHTMLAttributes<HTMLInputElement>;

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, type = "text", ...props },
  ref,
) {
  const classes = ["ui-input", className].filter(Boolean).join(" ");

  return <input className={classes} ref={ref} type={type} {...props} />;
});
