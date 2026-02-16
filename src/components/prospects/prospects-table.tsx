"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  type ColumnDef,
  type SortingState,
  type ColumnFiltersState,
  flexRender,
} from "@tanstack/react-table";
import { format } from "date-fns";
import {
  Search,
  MoreHorizontal,
  ExternalLink,
  User,
  ChevronLeft,
  ChevronRight,
  Users,
} from "lucide-react";

import { type Prospect, type ProspectStatus } from "@/lib/types";
import { PROSPECT_STATUS_CONFIG } from "@/lib/constants";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function getScoreBadgeClasses(score: number | null): string {
  if (score === null)
    return "bg-accent/30 text-muted-foreground/70 border border-border/30";
  if (score >= 80)
    return "bg-gradient-to-r from-emerald-500/20 to-emerald-400/10 text-emerald-400 border border-emerald-500/30 shadow-[0_0_8px_rgba(16,185,129,0.15)]";
  if (score >= 60)
    return "bg-gradient-to-r from-amber-500/20 to-amber-400/10 text-amber-400 border border-amber-500/30 shadow-[0_0_8px_rgba(245,158,11,0.15)]";
  return "bg-gradient-to-r from-red-500/20 to-red-400/10 text-red-400 border border-red-500/30 shadow-[0_0_8px_rgba(239,68,68,0.15)]";
}

function getStatusBadgeClasses(config: { color: string; bgColor: string }): string {
  const colorMap: Record<string, string> = {
    "text-slate-600":
      "bg-slate-500/10 text-slate-400 ring-1 ring-slate-500/20",
    "text-blue-600":
      "bg-blue-500/10 text-blue-400 ring-1 ring-blue-500/20 shadow-[0_0_6px_rgba(59,130,246,0.1)]",
    "text-emerald-600":
      "bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20 shadow-[0_0_6px_rgba(16,185,129,0.1)]",
    "text-red-600":
      "bg-red-500/10 text-red-400 ring-1 ring-red-500/20 shadow-[0_0_6px_rgba(239,68,68,0.1)]",
    "text-amber-600":
      "bg-amber-500/10 text-amber-400 ring-1 ring-amber-500/20 shadow-[0_0_6px_rgba(245,158,11,0.1)]",
    "text-violet-600":
      "bg-violet-500/10 text-violet-400 ring-1 ring-violet-500/20 shadow-[0_0_6px_rgba(139,92,246,0.1)]",
    "text-orange-600":
      "bg-orange-500/10 text-orange-400 ring-1 ring-orange-500/20 shadow-[0_0_6px_rgba(249,115,22,0.1)]",
    "text-pink-600":
      "bg-pink-500/10 text-pink-400 ring-1 ring-pink-500/20 shadow-[0_0_6px_rgba(236,72,153,0.1)]",
    "text-green-600":
      "bg-green-500/10 text-green-400 ring-1 ring-green-500/20 shadow-[0_0_6px_rgba(34,197,94,0.1)]",
    "text-gray-600":
      "bg-gray-500/10 text-gray-400 ring-1 ring-gray-500/20",
  };
  return colorMap[config.color] ?? "bg-accent/30 text-muted-foreground ring-1 ring-border/30";
}

interface ProspectsTableProps {
  prospects: Prospect[];
}

export function ProspectsTable({ prospects }: ProspectsTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filteredData = useMemo(() => {
    if (statusFilter === "all") return prospects;
    return prospects.filter((p) => p.status === statusFilter);
  }, [prospects, statusFilter]);

  const columns = useMemo<ColumnDef<Prospect>[]>(
    () => [
      {
        id: "name",
        accessorFn: (row) => `${row.first_name} ${row.last_name}`,
        header: "Nom",
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-violet-500/10 ring-1 ring-violet-500/20">
              <span className="text-xs font-semibold text-violet-400">
                {row.original.first_name[0]}
                {row.original.last_name[0]}
              </span>
            </div>
            <Link
              href={`/prospects/${row.original.id}`}
              className="font-medium text-foreground transition-colors hover:text-violet-400"
            >
              {row.original.first_name} {row.original.last_name}
            </Link>
          </div>
        ),
      },
      {
        accessorKey: "company_name",
        header: "Entreprise",
        cell: ({ getValue }) => {
          const value = getValue<string | null>();
          return <span className="text-muted-foreground">{value ?? "-"}</span>;
        },
      },
      {
        accessorKey: "job_title",
        header: "Poste",
        cell: ({ getValue }) => {
          const value = getValue<string | null>();
          return <span className="text-muted-foreground/70">{value ?? "-"}</span>;
        },
      },
      {
        accessorKey: "ai_score",
        header: "Score",
        cell: ({ getValue }) => {
          const score = getValue<number | null>();
          return (
            <Badge
              variant="secondary"
              className={`font-mono text-xs font-bold ${getScoreBadgeClasses(score)}`}
            >
              {score !== null ? score : "N/A"}
            </Badge>
          );
        },
      },
      {
        accessorKey: "status",
        header: "Statut",
        cell: ({ getValue }) => {
          const status = getValue<ProspectStatus>();
          const config = PROSPECT_STATUS_CONFIG[status];
          return (
            <Badge
              variant="secondary"
              className={`text-xs ${getStatusBadgeClasses(config)}`}
            >
              {config.label}
            </Badge>
          );
        },
      },
      {
        accessorKey: "created_at",
        header: "Date",
        cell: ({ getValue }) => {
          const date = getValue<string>();
          return (
            <span className="text-sm text-muted-foreground/70">
              {format(new Date(date), "dd/MM/yyyy")}
            </span>
          );
        },
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => {
          const prospect = row.original;
          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  className="text-muted-foreground/70 hover:text-foreground/80 hover:bg-accent/30"
                >
                  <MoreHorizontal className="size-4" />
                  <span className="sr-only">Actions</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="border-border/30 bg-popover shadow-xl shadow-black/10"
              >
                <DropdownMenuItem
                  asChild
                  className="text-foreground/80 focus:bg-violet-500/10 focus:text-violet-300"
                >
                  <Link href={`/prospects/${prospect.id}`}>
                    <User className="size-4" />
                    Voir profil
                  </Link>
                </DropdownMenuItem>
                {prospect.linkedin_url && (
                  <DropdownMenuItem
                    asChild
                    className="text-foreground/80 focus:bg-violet-500/10 focus:text-violet-300"
                  >
                    <a
                      href={prospect.linkedin_url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="size-4" />
                      Voir sur LinkedIn
                    </a>
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          );
        },
      },
    ],
    []
  );

  const table = useReactTable({
    data: filteredData,
    columns,
    state: {
      sorting,
      columnFilters,
      globalFilter,
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: (row, _columnId, filterValue: string) => {
      const search = filterValue.toLowerCase();
      const name =
        `${row.original.first_name} ${row.original.last_name}`.toLowerCase();
      const company = (row.original.company_name ?? "").toLowerCase();
      return name.includes(search) || company.includes(search);
    },
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  const pageIndex = table.getState().pagination.pageIndex;
  const pageCount = table.getPageCount();

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm group">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/70 transition-colors group-focus-within:text-violet-400" />
          <Input
            placeholder="Rechercher par nom ou entreprise..."
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            className="pl-9 border-border/30 bg-accent/20 text-foreground/90 placeholder:text-muted-foreground/50 transition-all focus:border-violet-500/50 focus:bg-accent/40 focus:ring-violet-500/20 focus:shadow-[0_0_12px_rgba(139,92,246,0.15)]"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-[200px] border-border/30 bg-accent/20 text-foreground/80">
            <SelectValue placeholder="Filtrer par statut" />
          </SelectTrigger>
          <SelectContent className="border-border/30 bg-popover">
            <SelectItem value="all">Tous</SelectItem>
            {(Object.keys(PROSPECT_STATUS_CONFIG) as ProspectStatus[]).map(
              (status) => (
                <SelectItem key={status} value={status}>
                  {PROSPECT_STATUS_CONFIG[status].label}
                </SelectItem>
              )
            )}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-border/20 bg-card/50 shadow-xl shadow-black/5">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow
                key={headerGroup.id}
                className="border-border/15 bg-accent/20 hover:bg-accent/20"
              >
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/70"
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length > 0 ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  className="group border-border/10 transition-colors hover:bg-violet-500/[0.04] hover:border-l-2 hover:border-l-violet-500/60"
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={columns.length}
                  className="h-40 text-center"
                >
                  <div className="flex flex-col items-center gap-3">
                    <div className="flex size-14 items-center justify-center rounded-2xl bg-violet-500/10 ring-1 ring-violet-500/20">
                      <Users className="size-7 text-violet-400/60" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">
                        Aucun prospect trouve
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground/50">
                        Essayez de modifier vos filtres de recherche
                      </p>
                    </div>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {pageCount > 0 && (
        <div className="flex items-center justify-between px-2">
          <p className="text-sm text-muted-foreground/70">
            Page {pageIndex + 1} sur {pageCount}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className="border-border/30 bg-accent/20 text-muted-foreground hover:bg-violet-500/10 hover:text-violet-300 hover:border-violet-500/30 disabled:opacity-30"
            >
              <ChevronLeft className="size-4" />
              Precedent
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className="border-border/30 bg-accent/20 text-muted-foreground hover:bg-violet-500/10 hover:text-violet-300 hover:border-violet-500/30 disabled:opacity-30"
            >
              Suivant
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
