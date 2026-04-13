import * as React from "react";

export function Alert({ className = "", children, ...props }) {
  return (
    <div
      className={`rounded-lg border border-red-500 bg-red-50 text-red-800 p-4 flex items-start gap-2 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function AlertDescription({ children, className = "" }) {
  return <p className={`text-sm leading-snug ${className}`}>{children}</p>;
}
