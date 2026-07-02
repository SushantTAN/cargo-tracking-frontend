"use client";
import * as React from "react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface DatePickerProps {
  value?: string | null;
  onChange: (value: string | null) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  testId?: string;
  /** Optional max date (inclusive) in YYYY-MM-DD */
  max?: string;
  min?: string;
}

/**
 * Simple in-house date picker with a calendar grid. Avoids the extra
 * `react-day-picker` dependency while giving the user a proper calendar UI
 * instead of the native <input type="date">.
 */
export function DatePicker({
  value, onChange, placeholder = "Pick a date",
  className, disabled, testId, max, min,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false);
  const [viewMonth, setViewMonth] = React.useState(() => {
    if (value) {
      const d = new Date(value);
      return new Date(d.getFullYear(), d.getMonth(), 1);
    }
    return new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  });

  React.useEffect(() => {
    if (value) {
      const d = new Date(value);
      setViewMonth(new Date(d.getFullYear(), d.getMonth(), 1));
    }
  }, [value]);

  const selected = value ? new Date(value) : null;

  const monthName = viewMonth.toLocaleString("en-US", { month: "long", year: "numeric" });

  const buildGrid = (m: Date) => {
    const first = new Date(m.getFullYear(), m.getMonth(), 1);
    const last = new Date(m.getFullYear(), m.getMonth() + 1, 0);
    const startDay = (first.getDay() + 6) % 7; // Monday = 0
    const days: (Date | null)[] = [];
    for (let i = 0; i < startDay; i++) days.push(null);
    for (let d = 1; d <= last.getDate(); d++) days.push(new Date(m.getFullYear(), m.getMonth(), d));
    while (days.length % 7 !== 0) days.push(null);
    return days;
  };

  const grid = buildGrid(viewMonth);

  const toISO = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const isDisabled = (d: Date) => {
    const iso = toISO(d);
    if (min && iso < min) return true;
    if (max && iso > max) return true;
    return false;
  };

  const handleSelect = (d: Date) => {
    if (isDisabled(d)) return;
    onChange(toISO(d));
    setOpen(false);
  };

  return (
    <div className="relative">
      <Button
        type="button"
        variant="outline"
        disabled={disabled}
        onClick={() => setOpen(!open)}
        className={cn("w-full justify-start font-normal h-10 text-left", !value && "text-muted-foreground", className)}
        data-testid={testId}
      >
        <Calendar className="mr-2 h-4 w-4" />
        {value || placeholder}
      </Button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div
            className="absolute z-50 mt-1 p-3 bg-popover border rounded-md shadow-elevated w-72"
            data-testid={testId ? `${testId}-calendar` : "date-picker-calendar"}
          >
            <div className="flex items-center justify-between mb-2">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1))}
                className="h-7 w-7"
                aria-label="Previous month"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <div className="font-medium text-sm">{monthName}</div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1))}
                className="h-7 w-7"
                aria-label="Next month"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-xs text-center text-muted-foreground mb-1">
              {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                <div key={i} className="font-medium py-1">{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1 text-sm">
              {grid.map((d, i) => {
                if (!d) return <div key={i} />;
                const iso = toISO(d);
                const isSelected = selected && toISO(selected) === iso;
                const today = toISO(new Date()) === iso;
                return (
                  <button
                    type="button"
                    key={i}
                    onClick={() => handleSelect(d)}
                    disabled={isDisabled(d)}
                    className={cn(
                      "h-8 rounded-md transition-colors",
                      isSelected
                        ? "bg-primary text-primary-foreground"
                        : today
                        ? "bg-accent text-accent-foreground font-semibold"
                        : "hover:bg-accent hover:text-accent-foreground",
                      isDisabled(d) && "opacity-30 cursor-not-allowed"
                    )}
                    data-testid={testId ? `${testId}-day-${iso}` : undefined}
                  >
                    {d.getDate()}
                  </button>
                );
              })}
            </div>
            <div className="flex justify-between mt-3 pt-2 border-t">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => { onChange(null); setOpen(false); }}
                data-testid={testId ? `${testId}-clear` : undefined}
              >
                Clear
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setOpen(false)}
              >
                Close
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
