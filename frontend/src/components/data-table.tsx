import React, { type ReactNode, useState, useEffect, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { cn } from '@/lib/utils';
import {
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    RefreshCw,
    Search,
    X,
} from 'lucide-react';

// ─── Types ───────────────────────────────────────────────────────────
export interface Column<T> {
    /** Unique key for the column */
    key: string;
    /** Header label */
    label: string;
    /** Whether the column should be hidden */
    hidden?: boolean;
    /** Fixed width or alignment class */
    className?: string;
    /** Render cell content */
    render: (row: T, index: number, meta: RowMeta) => ReactNode;
    /** Render custom header content */
    headerRender?: () => ReactNode;
    /** Enable sorting indicator icon (default: true) */
    sortable?: boolean;
}

export interface PaginationData {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

export interface RowMeta {
    rowNumber: number;
}

export interface DataTableProps<T> {
    columns: Column<T>[];
    data: T[];
    pagination?: PaginationData;

    // Search
    searchValue?: string;
    searchPlaceholder?: string;
    onSearch?: (value: string) => void;
    searchableFields?: (keyof T | ((row: T) => string))[];

    // Pagination callbacks
    onPageChange?: (page: number) => void;
    onPerPageChange?: (perPage: number) => void;
    perPageOptions?: number[];

    // Card Header area
    cardTitle?: string;
    cardIcon?: ReactNode;
    pageTitle?: string;
    pageSubtitle?: string;
    headerActions?: ReactNode;
    toolbarActions?: ReactNode;
    onRefresh?: () => void;

    // Empty state
    emptyIcon?: ReactNode;
    emptyText?: string;

    // Row key & handlers
    rowKey: (row: T) => string | number;
    onRowClick?: (row: T) => void;
    rowClassName?: (row: T) => string;
    noCard?: boolean;
}

export function DataTable<T>({
    columns,
    data,
    pagination: controlledPagination,
    searchValue: controlledSearchValue,
    searchPlaceholder = 'Cari...',
    onSearch,
    searchableFields,
    onPageChange,
    onPerPageChange,
    perPageOptions = [10, 20, 50, 100, 500],
    cardTitle,
    cardIcon,
    pageTitle,
    pageSubtitle,
    headerActions,
    toolbarActions,
    onRefresh,
    emptyIcon,
    emptyText = 'Tidak ada data yang sesuai.',
    rowKey,
    onRowClick,
    rowClassName,
    noCard = false,
}: DataTableProps<T>) {
    const isControlled = Boolean(controlledPagination && onPageChange);

    const [localSearch, setLocalSearch] = useState(controlledSearchValue ?? '');
    const [clientSearch, setClientSearch] = useState(controlledSearchValue ?? '');
    const [clientPage, setClientPage] = useState(1);
    const [clientPerPage, setClientPerPage] = useState(perPageOptions[0] || 10);

    useEffect(() => {
        if (controlledSearchValue !== undefined) {
            setLocalSearch(controlledSearchValue);
            setClientSearch(controlledSearchValue);
        }
    }, [controlledSearchValue]);

    // Handle instant real-time search typing
    const handleSearchChange = (val: string) => {
        setLocalSearch(val);
        if (onSearch) {
            onSearch(val);
        } else {
            setClientSearch(val);
            setClientPage(1);
        }
    };

    const handleClearSearch = useCallback(() => {
        setLocalSearch('');
        if (onSearch) {
            onSearch('');
        } else {
            setClientSearch('');
            setClientPage(1);
        }
    }, [onSearch]);

    const visibleColumns = columns.filter((c) => !c.hidden);

    const processedData = useMemo(() => {
        if (isControlled) return data;

        let filtered = [...data];

        if (clientSearch.trim()) {
            const query = clientSearch.toLowerCase().trim();
            filtered = filtered.filter((row) => {
                if (searchableFields && searchableFields.length > 0) {
                    return searchableFields.some((field) => {
                        const val = typeof field === 'function' ? field(row) : (row as any)[field];
                        return val ? String(val).toLowerCase().includes(query) : false;
                    });
                }
                return Object.values(row as Record<string, any>).some((val) =>
                    val ? String(val).toLowerCase().includes(query) : false,
                );
            });
        }

        return filtered;
    }, [data, isControlled, clientSearch, searchableFields]);

    const pagination: PaginationData = useMemo(() => {
        if (isControlled && controlledPagination) {
            return controlledPagination;
        }

        const total = processedData.length;
        const per_page = clientPerPage;
        const last_page = Math.max(1, Math.ceil(total / per_page));
        const current_page = Math.min(clientPage, last_page);
        const from = total === 0 ? 0 : (current_page - 1) * per_page + 1;
        const to = Math.min(from + per_page - 1, total);

        return {
            current_page,
            last_page,
            per_page,
            total,
            from,
            to,
        };
    }, [isControlled, controlledPagination, processedData.length, clientPerPage, clientPage]);

    const displayData = useMemo(() => {
        if (isControlled) return data;
        const start = (pagination.current_page - 1) * pagination.per_page;
        return processedData.slice(start, start + pagination.per_page);
    }, [isControlled, data, processedData, pagination.current_page, pagination.per_page]);

    const handlePageChangeInternal = (newPage: number) => {
        if (newPage < 1 || newPage > pagination.last_page) return;
        if (onPageChange) {
            onPageChange(newPage);
        } else {
            setClientPage(newPage);
        }
    };

    const handlePerPageChangeInternal = (newPerPage: number) => {
        if (onPerPageChange) {
            onPerPageChange(newPerPage);
        } else {
            setClientPerPage(newPerPage);
            setClientPage(1);
        }
    };

    const displayTitle = cardTitle || pageTitle;

    return (
        <div className="w-full space-y-4">
            {/* ─── Top Page Header (jika ada subtitle / headerActions terpisah di atas) ───── */}
            {(pageSubtitle || (headerActions && !displayTitle)) && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        {pageTitle && (
                            <h1 className="text-[16px] font-bold tracking-[-0.015em] text-[var(--ink)]">
                                {pageTitle}
                            </h1>
                        )}
                        {pageSubtitle && (
                            <p className="text-[12px] text-[var(--ink-3)] mt-0.5">
                                {pageSubtitle}
                            </p>
                        )}
                    </div>
                    {headerActions && <div className="flex items-center gap-2">{headerActions}</div>}
                </div>
            )}

            {/* ─── Unified Card Container: Warm Paper Workbench ─── */}
            <div
                className={cn(
                    'w-full overflow-hidden',
                    !noCard &&
                        'border border-[var(--line)] rounded-[6px] bg-[var(--canvas)] shadow-none'
                )}
            >
                {/* ─── Card Header: Icon + Title (Left) & Search + Filters (Right) ──────── */}
                <div className="px-4 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[var(--line)] bg-[var(--canvas)]">
                    <div className="flex items-center gap-2.5 min-w-0">
                        {cardIcon && (
                            <div className="size-8 rounded-[6px] bg-[var(--wa-tint)] text-[var(--wa)] border border-[var(--wa)]/15 flex items-center justify-center shrink-0">
                                {cardIcon}
                            </div>
                        )}
                        {displayTitle && (
                            <h2 className="text-[14px] font-bold tracking-[-0.015em] text-[var(--ink)] truncate">
                                {displayTitle}
                            </h2>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {/* Search Input */}
                        <div className="relative w-full sm:w-64">
                            <Search className="size-3.5 text-[var(--ink-3)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <Input
                                placeholder={searchPlaceholder}
                                value={localSearch}
                                onChange={(e) => handleSearchChange(e.target.value)}
                                className="h-8 pl-8 pr-7 rounded-[5px] border-[var(--line-strong)] text-[12px] bg-[var(--canvas)] text-[var(--ink)] placeholder:text-[var(--ink-3)] shadow-none"
                            />
                            {localSearch && (
                                <button
                                    type="button"
                                    onClick={handleClearSearch}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--ink-3)] hover:text-[var(--ink)]"
                                >
                                    <X className="h-3.5 w-3.5" />
                                </button>
                            )}
                        </div>

                        {/* Extra Toolbar Filters */}
                        {toolbarActions}

                        {/* Refresh Button */}
                        {onRefresh && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={onRefresh}
                                className="h-8 rounded-[5px] text-[12px] font-medium gap-1.5 px-3"
                            >
                                <RefreshCw className="h-3.5 w-3.5" />
                                Segarkan
                            </Button>
                        )}

                        {/* Header Action Button */}
                        {headerActions && !pageSubtitle && headerActions}
                    </div>
                </div>

                {/* ─── Table Content ────────────────────────────────────────────────────── */}
                <div data-slot="table-container" className="w-full overflow-x-auto select-none">
                    <table data-slot="table" className="w-full text-left border-collapse select-none text-[12px] tabular-nums">
                        <thead data-slot="table-header" className="bg-[var(--rail)] border-b border-[var(--line)]">
                            <tr data-slot="table-row">
                                {visibleColumns.map((col) => (
                                    <th
                                        key={col.key}
                                        data-slot="table-head"
                                        className={cn(
                                            'h-9 py-2 px-3.5 text-[11px] font-semibold text-[var(--ink-2)] bg-[var(--rail)] border-r border-r-[var(--hover)] last:border-r-0 whitespace-nowrap',
                                            col.className,
                                        )}
                                    >
                                        <span>{col.headerRender ? col.headerRender() : col.label}</span>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody data-slot="table-body" className="divide-y divide-[var(--line)]">
                            {displayData.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={visibleColumns.length}
                                        className="py-12 text-center text-[var(--ink-3)] text-[12.5px]"
                                    >
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            {emptyIcon}
                                            <span>{emptyText}</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                displayData.map((row, index) => {
                                    const meta: RowMeta = {
                                        rowNumber:
                                            (pagination.current_page - 1) * pagination.per_page + index + 1,
                                    };
                                    return (
                                        <tr
                                            key={rowKey(row)}
                                            data-slot="table-row"
                                            className={cn(
                                                'h-[38px] even:bg-[var(--subtle)] hover:bg-[var(--hover)] transition-colors',
                                                onRowClick && 'cursor-pointer',
                                                rowClassName?.(row),
                                            )}
                                            onClick={() => onRowClick?.(row)}
                                        >
                                            {visibleColumns.map((col) => (
                                                <td
                                                    key={col.key}
                                                    data-slot="table-cell"
                                                    className={cn(
                                                        'h-[38px] py-1.5 px-3.5 text-[12px] text-[var(--ink)] border-r border-r-[var(--hover)] last:border-r-0 align-middle whitespace-nowrap',
                                                        col.className,
                                                    )}
                                                >
                                                    <div className="max-h-[34px] overflow-hidden leading-[1.35] [&>*]:max-w-full">
                                                        {col.render(row, index, meta)}
                                                    </div>
                                                </td>
                                            ))}
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {/* ─── Card Footer: Pagination ──────────────────────────────────────────── */}
                <div className="px-4 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-[var(--line)] bg-[var(--canvas)] text-[12px] text-[var(--ink-3)]">
                    <div className="tabular-nums">
                        Menampilkan <span className="font-semibold text-[var(--ink)]">{pagination.total}</span> data
                    </div>

                    <div className="flex items-center gap-3 self-end sm:self-center">
                        <div className="flex items-center gap-1.5">
                            <span className="text-[11.5px]">Baris:</span>
                            <SearchableSelect
                                className="w-20"
                                clearable={false}
                                value={pagination.per_page.toString()}
                                onValueChange={(v) => v && handlePerPageChangeInternal(Number(v))}
                                options={perPageOptions.map((n) => ({ value: n.toString(), label: n.toString() }))}
                                placeholder="10"
                            />
                        </div>

                        <div className="whitespace-nowrap font-mono text-[11.5px] text-[var(--ink-2)] tabular-nums">
                            Hal {pagination.total === 0 ? 0 : pagination.current_page} / {pagination.total === 0 ? 0 : pagination.last_page}
                        </div>

                        <div className="flex items-center gap-1">
                            <Button
                                variant="outline"
                                size="icon"
                                className="size-7 rounded-[5px] p-0"
                                title="Halaman Pertama"
                                onClick={() => handlePageChangeInternal(1)}
                                disabled={pagination.current_page <= 1}
                            >
                                <ChevronsLeft className="size-3.5" />
                            </Button>

                            <Button
                                variant="outline"
                                size="icon"
                                className="size-7 rounded-[5px] p-0"
                                title="Sebelumnya"
                                onClick={() => handlePageChangeInternal(pagination.current_page - 1)}
                                disabled={pagination.current_page <= 1}
                            >
                                <ChevronLeft className="size-3.5" />
                            </Button>

                            <Button
                                variant="outline"
                                size="icon"
                                className="size-7 rounded-[5px] p-0"
                                title="Berikutnya"
                                onClick={() => handlePageChangeInternal(pagination.current_page + 1)}
                                disabled={pagination.current_page >= pagination.last_page || pagination.total === 0}
                            >
                                <ChevronRight className="size-3.5" />
                            </Button>

                            <Button
                                variant="outline"
                                size="icon"
                                className="size-7 rounded-[5px] p-0"
                                title="Halaman Terakhir"
                                onClick={() => handlePageChangeInternal(pagination.last_page)}
                                disabled={pagination.current_page >= pagination.last_page || pagination.total === 0}
                            >
                                <ChevronsRight className="size-3.5" />
                            </Button>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}

