"use client";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function LoadingSpinner({ className, label }: { className?: string; label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 p-4">
      <Loader2 className={cn("h-6 w-6 animate-spin text-primary", className)} />
      {label && <p className="text-sm text-muted-foreground">{label}</p>}
    </div>
  );
}

export function FullPageLoader({ label }: { label?: string }) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <LoadingSpinner label={label || "Loading..."} />
    </div>
  );
}
