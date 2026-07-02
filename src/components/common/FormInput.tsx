"use client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { FieldError } from "react-hook-form";

interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: FieldError;
  helperText?: string;
}

export function FormInput({ label, error, helperText, className, ...props }: FormInputProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={props.id || props.name}>{label}</Label>
      <Input
        {...props}
        className={cn(error && "border-destructive", className)}
        aria-invalid={!!error}
      />
      {error && <p className="text-sm text-destructive">{error.message}</p>}
      {!error && helperText && <p className="text-sm text-muted-foreground">{helperText}</p>}
    </div>
  );
}
