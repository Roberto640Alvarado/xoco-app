"use client";

import { Table2 } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TableSkeletonRows } from "@/components/ui/table-skeleton";
import { formatPercent } from "@/lib/format";
import type { MonthCloseSection } from "../lib/aggregate";
import { GrowthChip } from "./growth-chip";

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
  lastYearLabel: string;
  yearGrowthColumnLabel: string;
  isLoading: boolean;
}

const dash = "—";

/** Réplica de la hoja "CIERRE DE MES" del Excel (una fila por tema), más la comparación contra el mismo mes del año pasado. */
export function MonthCloseSummaryTable({ rows, previousMonthLabel, closeMonthLabel, growthColumnLabel, lastYearLabel, yearGrowthColumnLabel, isLoading }: MonthCloseSummaryTableProps) {
  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
      <div className="flex min-w-0 items-center gap-3 p-4 sm:p-5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
          <Table2 className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-foreground">Resumen del cierre</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">Las columnas de la hoja de cierre del Excel, más el mismo mes del año pasado.</p>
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
              <TableHead className="text-right">{lastYearLabel}</TableHead>
              <TableHead className="whitespace-normal text-right">{yearGrowthColumnLabel}</TableHead>
              <TableHead className="text-right">Meta</TableHead>
              <TableHead className="pr-4 text-right sm:pr-5">Alcance</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableSkeletonRows rows={3} columns={8} />
            ) : (
              rows.map(({ label, section, formatValue }) => {
                const growthCell = (value: number | null) => (value == null ? <span className="text-muted-foreground">{dash}</span> : <GrowthChip value={value} />);
                return (
                  <TableRow key={label}>
                    <TableCell className="pl-4 font-medium text-foreground sm:pl-5">{label}</TableCell>
                    <TableCell className="text-right tabular-nums text-muted-foreground">{section.previousTotal != null ? formatValue(section.previousTotal) : dash}</TableCell>
                    <TableCell className="text-right font-semibold tabular-nums">{section.closeTotal != null ? formatValue(section.closeTotal) : dash}</TableCell>
                    <TableCell className="text-right">{growthCell(section.growthPercent)}</TableCell>
                    <TableCell className="text-right tabular-nums text-muted-foreground">{section.lastYearTotal != null ? formatValue(section.lastYearTotal) : dash}</TableCell>
                    <TableCell className="text-right">{growthCell(section.yearGrowthPercent)}</TableCell>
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
