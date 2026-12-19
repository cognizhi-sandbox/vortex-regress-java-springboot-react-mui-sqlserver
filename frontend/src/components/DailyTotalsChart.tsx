import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import { BarChart } from "@mui/x-charts/BarChart";

import type { Totals } from "../lib/entries";

const DAY = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });

function dayLabel(iso: string): string {
  const [y = 0, m = 1, d = 1] = iso.split("-").map(Number);
  return DAY.format(new Date(y, m - 1, d));
}

/** The hours per day of the period as bars, with its public holidays marked and listed. */
export function DailyTotalsChart({
  totals,
  from,
  to,
  title,
}: {
  totals: Totals;
  from: string;
  to: string;
  title: string;
}) {
  const days: string[] = [];
  for (
    let d = new Date(`${from}T00:00:00Z`);
    d <= new Date(`${to}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + 1)
  ) {
    days.push(d.toISOString().slice(0, 10));
  }
  const hours = new Map(totals.days.map((d) => [d.date, d.hours]));
  const holidays = new Set(totals.holidays.map((h) => h.date));
  const summary = totals.days.length
    ? totals.days.map((d) => `${String(d.hours)} h on ${dayLabel(d.date)}`).join(", ")
    : "none recorded";
  return (
    <>
      <Box role="img" aria-label={`Hours per day, ${title}: ${summary}`} sx={{ width: "100%" }}>
        <BarChart
          height={190}
          hideLegend
          xAxis={[
            {
              scaleType: "band",
              data: days,
              valueFormatter: (v: string) => dayLabel(v),
              tickLabelInterval: (_v: string, i: number) => i % 7 === 0,
            },
          ]}
          yAxis={[{ min: 0, max: 12, valueFormatter: (v: number) => `${String(v)} h` }]}
          series={[
            {
              data: days.map((d) => hours.get(d) ?? null),
              label: "Hours worked",
              color: "#1E5AA8",
              valueFormatter: (v) => (v === null ? "" : `${String(v)} h`),
            },
            {
              data: days.map((d) => (holidays.has(d) ? 12 : null)),
              label: "Public holiday",
              color: "#F2C879",
              valueFormatter: () => "Public holiday",
            },
          ]}
        />
      </Box>
      {totals.holidays.length > 0 && (
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 1 }}>
          {totals.holidays.map((h) => (
            <Chip
              key={h.date}
              size="small"
              label={`● ${dayLabel(h.date)} · ${h.name}`}
              sx={{ bgcolor: "warning.light", color: "warning.dark" }}
            />
          ))}
        </Box>
      )}
    </>
  );
}
