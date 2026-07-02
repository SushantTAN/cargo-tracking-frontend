"use client";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { FieldError } from "react-hook-form";

interface FormCheckboxProps {
  label: string;
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  error?: FieldError;
  disabled?: boolean;
}

export function FormCheckbox({ label, checked, onCheckedChange, error, disabled }: FormCheckboxProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center space-x-2">
        <Checkbox
          id={label}
          checked={checked}
          onCheckedChange={(v) => onCheckedChange?.(v === true)}
          disabled={disabled}
        />
        <Label htmlFor={label} className="cursor-pointer">{label}</Label>
      </div>
      {error && <p className="text-sm text-destructive">{error.message}</p>}
    </div>
  );
}
