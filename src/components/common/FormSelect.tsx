"use client";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { FieldError } from "react-hook-form";

export interface SelectOption {
  label: string;
  value: string;
}

interface FormSelectProps {
  label: string;
  name?: string;
  error?: FieldError;
  options: SelectOption[];
  value?: string | null | undefined;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  helperText?: string;
}

export function FormSelect({
  label, name, error, options, value, onValueChange,
  placeholder = "Select...", disabled, className, helperText,
}: FormSelectProps) {
  // Convert null/undefined to empty string for the Radix Select
  const selectValue = value == null ? "" : value;
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      <Select
        value={selectValue || undefined}
        onValueChange={onValueChange}
        disabled={disabled}
        name={name}
      >
        <SelectTrigger id={name} className={cn(error && "border-destructive", className)}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && <p className="text-sm text-destructive">{error.message}</p>}
      {!error && helperText && <p className="text-sm text-muted-foreground">{helperText}</p>}
    </div>
  );
}
