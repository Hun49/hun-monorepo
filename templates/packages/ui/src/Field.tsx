import type { ReactNode } from "react";

export interface FieldProps {
  label: string;
  htmlFor: string;
  children: ReactNode;
}

export function Field({ label, htmlFor, children }: FieldProps) {
  return (
    <div className="space-y-1">
      <label className="block text-sm text-slate-300" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
    </div>
  );
}
