"use client";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { CARGO_STATUS_LABELS } from "@/lib/cargo-constants";
import { CargoStatus } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useTheme } from "@/components/ThemeProvider";

interface StatusPieChartProps {
  data: Record<string, number>;
  title?: string;
  description?: string;
}

// Distinct hex colors per status. These are saturated enough to be
// distinguishable on both light and dark backgrounds, with sufficient
// luminance contrast against both backgrounds.
const STATUS_HEX: Record<CargoStatus, string> = {
  PENDING:         "#f97316", // orange-500
  PICKED_UP:        "#3b82f6", // blue-500
  IN_TRANSIT:       "#6366f1", // indigo-500
  ARRIVED_AT_HUB:   "#a855f7", // purple-500
  OUT_FOR_DELIVERY: "#eab308", // yellow-500
  DELIVERED:        "#22c55e", // green-500
  CANCELLED:        "#ef4444", // red-500
};

interface ChartDatum {
  name: string;
  value: number;
  status: CargoStatus;
  color: string;
}

export function StatusPieChart({ data, title = "Cargo by Status", description }: StatusPieChartProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const chartData: ChartDatum[] = (Object.entries(data) as Array<[CargoStatus, number]>)
    .filter(([, count]) => count > 0)
    .map(([status, count]) => ({
      name: CARGO_STATUS_LABELS[status],
      value: count,
      status,
      color: STATUS_HEX[status],
    }));

  // Tooltip / legend colors that adapt to dark mode.
  const tooltipStyle = {
    background: isDark ? "hsl(224 71% 6%)" : "hsl(0 0% 100%)",
    border: `1px solid hsl(var(--border))`,
    borderRadius: "8px",
    color: isDark ? "hsl(210 40% 98%)" : "hsl(224 71% 4%)",
    fontSize: "12px",
    padding: "8px 12px",
  };
  const legendColor = isDark ? "hsl(210 40% 98%)" : "hsl(224 71% 4%)";
  const emptyColor = isDark ? "hsl(215 20% 65%)" : "hsl(220 9% 46%)";

  if (chartData.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
        <CardContent>
          <p className="text-sm py-8 text-center" style={{ color: emptyColor }}>No data yet</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-soft">
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={90}
                paddingAngle={3}
                dataKey="value"
                stroke={isDark ? "hsl(224 71% 4%)" : "#fff"}
                strokeWidth={2}
              >
                {chartData.map((entry) => (
                  <Cell key={entry.status} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={tooltipStyle}
                itemStyle={{ color: tooltipStyle.color }}
                labelStyle={{ color: tooltipStyle.color, fontWeight: 600, marginBottom: 4 }}
                formatter={(value: number, _name, props) => [`${value} (${props.payload.status})`, "Count"]}
              />
              <Legend
                verticalAlign="bottom"
                height={36}
                iconType="circle"
                wrapperStyle={{ fontSize: "12px", color: legendColor }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
