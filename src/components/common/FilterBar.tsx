"use client";
import { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MultiSelect, MultiSelectOption } from "@/components/common/MultiSelect";
import { Select, SelectOption } from "@/components/common/Select";
import { Search, X } from "lucide-react";

export interface SelectFilterDef {
  key: string;
  label: string;
  options: SelectOption[];
  /** Use a single-select dropdown (Select) instead of multi-select combobox. */
  single?: boolean;
}

interface FilterBarProps {
  searchValue?: string;
  onSearchChange?: (v: string) => void;
  searchPlaceholder?: string;
  selects?: SelectFilterDef[];
  selectedValues: Record<string, string[]>;
  onSelectChange: (key: string, value: string[]) => void;
  onClear?: () => void;
  rightSlot?: ReactNode;
  testId?: string;
}

export function FilterBar({
  searchValue, onSearchChange, searchPlaceholder = "Search...",
  selects = [], selectedValues, onSelectChange, onClear, rightSlot, testId,
}: FilterBarProps) {
  const hasAnyFilter = !!searchValue || selects.some((s) => (selectedValues[s.key]?.length || 0) > 0);

  return (
    <div
      className="flex flex-wrap items-center gap-2 p-3 bg-accent/20 rounded-lg border"
      data-testid={testId}
    >
      {onSearchChange && (
        <div className="relative flex-1 min-w-[180px] max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={searchValue || ""}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="pl-9"
            data-testid={testId ? `${testId}-search` : undefined}
          />
        </div>
      )}
      {selects.map((sel) => (
        <div key={sel.key} className="min-w-[180px]">
          {sel.single ? (
            <Select
              options={[{ label: `All ${sel.label.toLowerCase()}`, value: "" }, ...sel.options]}
              value={(selectedValues[sel.key] && selectedValues[sel.key][0]) || ""}
              onValueChange={(v) => onSelectChange(sel.key, v ? [v] : [])}
              placeholder={sel.label}
              testId={testId ? `${testId}-${sel.key}` : `filter-${sel.key}`}
            />
          ) : (
            <MultiSelect
              options={sel.options}
              value={selectedValues[sel.key] || []}
              onChange={(v) => onSelectChange(sel.key, v)}
              placeholder={sel.label}
              testId={testId ? `${testId}-${sel.key}` : `filter-${sel.key}`}
            />
          )}
        </div>
      ))}
      {hasAnyFilter && onClear && (
        <Button variant="ghost" size="sm" onClick={onClear} data-testid={testId ? `${testId}-clear` : "filter-clear"}>
          <X className="mr-1 h-4 w-4" />
          Clear filters
        </Button>
      )}
      {rightSlot && <div className="ml-auto">{rightSlot}</div>}
    </div>
  );
}
