import type { ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "sun" | "outline";
}

export const Button = ({ variant = "primary", className = "", type = "submit", ...props }: ButtonProps) => (
  <button type={type} className={`btn btn-${variant} ${className}`} {...props} />
);
