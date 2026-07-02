"use client";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { FieldError } from "react-hook-form";

interface FormTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: FieldError;
  helperText?: string;
}

export function FormTextarea({ label, error, helperText, className, ...props }: FormTextareaProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={props.id || props.name}>{label}</Label>
      <Textarea
        {...props}
        className={cn(error && "border-destructive", className)}
        aria-invalid={!!error}
      />
      {error && <p className="text-sm text-destructive">{error.message}</p>}
      {!error && helperText && <p className="text-sm text-muted-foreground">{helperText}</p>}
    </div>
  );
}
