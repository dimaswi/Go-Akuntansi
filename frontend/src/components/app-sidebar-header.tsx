import React from 'react';
import { Breadcrumbs, BreadcrumbItemType } from '@/components/breadcrumbs';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Separator } from '@/components/ui/separator';

export function AppSidebarHeader({ breadcrumbs = [] }: { breadcrumbs?: BreadcrumbItemType[] }) {
    return (
        <header className="flex h-12 shrink-0 items-center justify-between border-b border-[var(--line)] px-4 transition-[width,height] ease-linear bg-[var(--canvas)]">
            <div className="flex items-center gap-2">
                <SidebarTrigger className="-ml-1" />
                <Separator orientation="vertical" className="mr-2 h-4 bg-[var(--line)]" />
                <Breadcrumbs breadcrumbs={breadcrumbs} />
            </div>

            <div className="flex items-center gap-3">
                <div className="relative hidden md:flex items-center">
                    <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--ink-3)]">
                        <svg className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="11" cy="11" r="8" />
                            <path d="m21 21-4.3-4.3" />
                        </svg>
                    </span>
                    <input
                        type="text"
                        placeholder="Cari transaksi..."
                        className="pl-8 pr-7 h-7 w-56 rounded-[5px] border border-[var(--line-strong)] bg-[var(--subtle)] text-[12px] text-[var(--ink)] placeholder:text-[var(--ink-3)] focus:outline-none focus:border-[var(--ink)] focus:bg-[var(--canvas)] transition-colors"
                    />
                    <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-[var(--ink-3)] font-mono px-1 py-0.5 rounded-[3px] bg-[var(--rail)] border border-[var(--line)]">
                        /
                    </kbd>
                </div>
            </div>
        </header>
    );
}
