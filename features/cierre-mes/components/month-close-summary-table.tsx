"use client";

import { ArrowDownRight, ArrowUpRight, Table2 } from "lucide-react";
import { cn } from "cn";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TableSkeletonRows } from "@/components/ui/table-skeleton";
import { formatPercent } from "@/lib/format";
import type { MonthCloseSection } from "../lib/aggregate";

export interface MonthCloseSummaryRow {
  label: string;
  section: MonthCloseSection;
  formatValue: (value: number) => string;
}

interface MonthCloseSummaryTableProps {
  rows: MonthCloseSummaryRow[];
  previousMonthLabel: string;
  closeMonthLabel: string;
  growthColumnLabel: string;
  isLoading: boolean;
}

const dash = "—";

/** Réplica de la hoja "CIERRE DE MES" del Excel: una fila por tema con las mismas 5 columnas. */
export function MonthCloseSummaryTable({ rows, previousMonthLabel, closeMonthLabel, growthColumnLabel, isLoading }: MonthCloseSummaryTableProps) {
  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
      <div className="flex min-w-0 items-center gap-3 p-4 sm:p-5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
          <Table2 className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-foreground">Resumen del cierre</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">Las mismas columnas de la hoja de cierre del Excel.</p>
        </div>
      </div>
      <div className="overflow-x-auto border-t border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4 sm:pl-5">Tema</TableHead>
              <TableHead className="text-right">{previousMonthLabel}</TableHead>
              <TableHead className="text-right">{closeMonthLabel}</TableHead>
              <TableHead className="whitespace-normal text-right">{growthColumnLabel}</TableHead>
              <TableHead className="text-right">Meta</TableHead>
              <TableHead className="pr-4 text-right sm:pr-5">Alcance</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableSkeletonRows rows={3} columns={6} />
            ) : (
              rows.map(({ label, section, formatValue }) => {
                const growth = section.growthPercent;
                const up = growth != null && growth >= 0;
                const Arrow = up ? ArrowUpRight : ArrowDownRight;
                return (
                  <TableRow key={label}>
                    <TableCell className="pl-4 font-medium text-foreground sm:pl-5">{label}</TableCell>
                    <TableCell className="text-right tabular-nums text-muted-foreground">{section.previousTotal != null ? formatValue(section.previousTotal) : dash}</TableCell>
                    <TableCell className="text-right font-semibold tabular-nums">{section.closeTotal != null ? formatValue(section.closeTotal) : dash}</TableCell>
                    <TableCell className="text-right">
                      {growth == null ? (
                        <span className="text-muted-foreground">{dash}</span>
                      ) : (
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium tabular-nums",
                            up ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "bg-amber-500/15 text-amber-800 dark:text-amber-200",
                          )}
                        >
                          <Arrow className="size-3.5" aria-hidden="true" />
                          {up ? "+" : "−"}
                          {formatPercent(Math.abs(growth))}
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{section.target != null ? formatValue(section.target) : dash}</TableCell>
                    <TableCell className="pr-4 text-right font-semibold tabular-nums sm:pr-5">{formatPercent(section.reachPercent)}</TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}
