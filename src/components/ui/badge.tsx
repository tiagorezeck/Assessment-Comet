import * as React from "react";
import { cn } from "../../lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "destructive" | "outline";
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  const base = "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2";
  const variants: Record<string, string> = {
    default: "border-transparent bg-primary text-primary-foreground shadow bg-cyan-600 text-white",
    secondary: "border-transparent bg-secondary text-secondary-foreground bg-slate-800 text-slate-100",
    destructive: "border-transparent bg-destructive text-destructive-foreground bg-red-600 text-white",
    outline: "text-foreground border-white/20 text-white",
  };

  return <div className={cn(base, variants[variant] || variants.default, className)} {...props} />;
}
