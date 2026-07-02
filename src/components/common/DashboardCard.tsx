"use client";
import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface DashboardCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon: LucideIcon;
  trend?: { value: string; positive?: boolean };
  gradient?: boolean;
  iconClassName?: string;
}

export function DashboardCard({
  title, value, description, icon: Icon, trend, gradient, iconClassName,
}: DashboardCardProps) {
  return (
    <Card className={cn(
      "shadow-soft hover:shadow-elevated transition-shadow overflow-hidden relative",
      gradient && "bg-brand-gradient text-white border-0"
    )}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className={cn("text-xs font-semibold uppercase tracking-wider", gradient ? "text-white/80" : "text-muted-foreground")}>
              {title}
            </p>
            <p className="text-3xl font-display font-bold tracking-tight">{value}</p>
            {description && (
              <p className={cn("text-xs", gradient ? "text-white/80" : "text-muted-foreground")}>
                {description}
              </p>
            )}
            {trend && (
              <p className={cn(
                "text-xs font-medium inline-flex items-center gap-1",
                trend.positive ? "text-green-600" : "text-red-600",
                gradient && (trend.positive ? "text-white" : "text-white/90")
              )}>
                <ArrowUpRight className={cn("h-3 w-3", !trend.positive && "rotate-180")} />
                {trend.value}
              </p>
            )}
          </div>
          <div className={cn(
            "rounded-xl p-3 flex items-center justify-center",
            gradient ? "bg-white/15" : "bg-soft-gradient",
            iconClassName
          )}>
            <Icon className={cn("h-6 w-6", gradient ? "text-white" : "text-primary")} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
