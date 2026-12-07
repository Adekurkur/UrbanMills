import { cva, type VariantProps } from "class-variance-authority";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { ComponentProps } from "react";

export function cn(...values: ClassValue[]) {
  return twMerge(clsx(values));
}

const buttonVariants = cva("button", {
  variants: { variant: { default: "button-primary", outline: "button-outline", ghost: "button-ghost" } },
  defaultVariants: { variant: "default" },
});

export function Button({ className, variant, type = "button", ...props }: ComponentProps<"button"> & VariantProps<typeof buttonVariants>) {
  return <button type={type} className={cn(buttonVariants({ variant }), className)} {...props} />;
}

export function Card({ className, ...props }: ComponentProps<"section">) {
  return <section className={cn("card", className)} {...props} />;
}

export function Badge({ children }: { children: string }) {
  const tone = ["Active", "Completed", "On target", "Recorded", "Within budget"].includes(children) ? "positive" :
    ["At risk", "Overdue", "Over budget"].includes(children) ? "negative" : ["Near target", "In Progress", "Fully utilized"].includes(children) ? "warning" : "neutral";
  return <span className={`badge badge-${tone}`}><span aria-hidden="true" />{children}</span>;
}

export function Progress({ value }: { value: number | null }) {
  if (value === null) return <span>—</span>;
  return <div className="progress-cell"><div className="progress-track" role="progressbar" aria-label="Activity progress" aria-valuenow={value}><i style={{ width: `${value}%` }} /></div><span>{new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(value)}%</span></div>;
}
