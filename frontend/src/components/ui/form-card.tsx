import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Save, Loader2, type LucideIcon } from "lucide-react";

export interface FormCardProps {
    title: React.ReactNode;
    subtitle?: React.ReactNode;
    icon?: LucideIcon;
    onBack?: () => void;
    headerActions?: React.ReactNode;
    actions?: React.ReactNode;
    onSubmit?: (e: React.FormEvent<any>) => void;
    children: React.ReactNode;
    footer?: React.ReactNode;
    loading?: boolean;
    submitText?: string;
    cancelText?: string;
    onCancel?: () => void;
    className?: string;
    contentClassName?: string;
}

export function FormCard({
    title,
    subtitle,
    icon: Icon,
    onBack,
    headerActions,
    actions,
    onSubmit,
    children,
    footer,
    loading = false,
    submitText = "Simpan",
    cancelText = "Batal",
    onCancel,
    className,
    contentClassName,
}: FormCardProps) {
    const finalHeaderActions = headerActions || actions;

    return (
        <div className={cn("w-full max-w-full", className)}>
            <div className="w-full border border-[var(--line)] rounded-[6px] bg-[var(--canvas)] overflow-hidden shadow-none">
                <div className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--line)] bg-[var(--canvas)]">
                    <div className="flex items-center gap-3 min-w-0">
                        {onBack && (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={onBack}
                                className="h-8 w-8 p-0 rounded-[5px] shrink-0"
                                title="Kembali"
                            >
                                <ArrowLeft className="size-4" />
                            </Button>
                        )}
                        <div className="flex items-center gap-2.5 min-w-0">
                            {Icon && (
                                <div className="size-8 rounded-[6px] bg-[var(--wa-tint)] text-[var(--wa)] border border-[var(--wa)]/15 flex items-center justify-center shrink-0">
                                    <Icon className="size-4" />
                                </div>
                            )}
                            <div className="min-w-0">
                                <h1 className="text-[14px] font-bold tracking-[-0.015em] text-[var(--ink)] truncate">
                                    {title}
                                </h1>
                                {subtitle && (
                                    <p className="text-[11.5px] text-[var(--ink-3)] truncate">
                                        {subtitle}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                    {finalHeaderActions && (
                        <div className="flex items-center gap-2 shrink-0">
                            {finalHeaderActions}
                        </div>
                    )}
                </div>

                {onSubmit ? (
                    <form onSubmit={onSubmit}>
                        <div className={cn("p-4 sm:p-5 space-y-5", contentClassName)}>
                            {children}
                        </div>
                        {footer !== null && (
                            <div className="px-4 py-3 sm:px-5 bg-[var(--subtle)] border-t border-[var(--line)] flex items-center justify-between sm:justify-end gap-2">
                                {footer ? footer : (
                                    <>
                                        {onCancel && (
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={onCancel}
                                                className="h-8 rounded-[5px] text-[12px] px-3"
                                            >
                                                {cancelText}
                                            </Button>
                                        )}
                                        <Button
                                            type="submit"
                                            size="sm"
                                            disabled={loading}
                                            className="h-8 rounded-[5px] bg-[var(--wa)] text-white border border-[var(--wa)] hover:bg-[var(--wa-hover)] text-[12px] font-semibold px-3.5 gap-1.5"
                                        >
                                            {loading ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
                                            <span>{submitText}</span>
                                        </Button>
                                    </>
                                )}
                            </div>
                        )}
                    </form>
                ) : (
                    <div>
                        <div className={cn("p-4 sm:p-5 space-y-5", contentClassName)}>
                            {children}
                        </div>
                        {footer && (
                            <div className="px-4 py-3 sm:px-5 bg-[var(--subtle)] border-t border-[var(--line)] flex items-center justify-between sm:justify-end gap-2">
                                {footer}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

export interface FormSectionProps {
    title: string;
    description?: string;
    icon?: LucideIcon;
    children: React.ReactNode;
    className?: string;
}

export function FormSection({ title, description, icon: Icon, children, className }: FormSectionProps) {
    return (
        <div className={cn("space-y-3.5", className)}>
            <div className="border-b border-[var(--line)] pb-2 flex items-center gap-2">
                {Icon && <Icon className="size-3.5 text-[var(--wa)] shrink-0" />}
                <div>
                    <h3 className="text-[13px] font-bold tracking-[-0.01em] text-[var(--ink)]">
                        {title}
                    </h3>
                    {description && <p className="text-[11.5px] text-[var(--ink-3)]">{description}</p>}
                </div>
            </div>
            {children}
        </div>
    );
}

export interface DetailCardProps {
    title: React.ReactNode;
    subtitle?: React.ReactNode;
    icon?: LucideIcon;
    onBack?: () => void;
    badges?: React.ReactNode;
    statusBadge?: React.ReactNode;
    headerActions?: React.ReactNode;
    actions?: React.ReactNode;
    children: React.ReactNode;
    className?: string;
    contentClassName?: string;
}

export function DetailCard({
    title,
    subtitle,
    icon: Icon,
    onBack,
    badges,
    statusBadge,
    headerActions,
    actions,
    children,
    className,
    contentClassName,
}: DetailCardProps) {
    const finalBadges = badges || statusBadge;
    const finalActions = headerActions || actions;

    return (
        <div className={cn("w-full max-w-full", className)}>
            <div className="w-full border border-[var(--line)] rounded-[6px] bg-[var(--canvas)] overflow-hidden shadow-none">
                <div className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--line)] bg-[var(--canvas)]">
                    <div className="flex items-center gap-3 min-w-0">
                        {onBack && (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={onBack}
                                className="h-8 w-8 p-0 rounded-[5px] shrink-0"
                                title="Kembali"
                            >
                                <ArrowLeft className="size-4" />
                            </Button>
                        )}
                        <div className="flex items-center gap-2.5 min-w-0">
                            {Icon && (
                                <div className="size-8 rounded-[6px] bg-[var(--wa-tint)] text-[var(--wa)] border border-[var(--wa)]/15 flex items-center justify-center shrink-0">
                                    <Icon className="size-4" />
                                </div>
                            )}
                            <div className="min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                    <h1 className="text-[14px] font-bold tracking-[-0.015em] text-[var(--ink)] truncate">
                                        {title}
                                    </h1>
                                    {finalBadges}
                                </div>
                                {subtitle && (
                                    <p className="text-[11.5px] text-[var(--ink-3)] font-mono truncate">
                                        {subtitle}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                    {finalActions && (
                        <div className="flex items-center gap-2 shrink-0">
                            {finalActions}
                        </div>
                    )}
                </div>

                <div className={cn("p-4 sm:p-5 space-y-5", contentClassName)}>
                    {children}
                </div>
            </div>
        </div>
    );
}
