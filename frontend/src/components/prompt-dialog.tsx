import React, { useState, useEffect } from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { RotateCcw, Loader2 } from 'lucide-react';

interface PromptDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    description?: React.ReactNode;
    label?: string;
    placeholder?: string;
    defaultValue?: string;
    confirmText?: string;
    cancelText?: string;
    variant?: 'destructive' | 'default';
    onSubmit: (value: string) => void | Promise<void>;
    loading?: boolean;
}

export function PromptDialog({
    open,
    onOpenChange,
    title,
    description,
    label,
    placeholder = 'Masukkan keterangan...',
    defaultValue = '',
    confirmText = 'Konfirmasi',
    cancelText = 'Batal',
    variant = 'default',
    onSubmit,
    loading = false,
}: PromptDialogProps) {
    const [value, setValue] = useState(defaultValue);

    useEffect(() => {
        if (open) {
            setValue(defaultValue);
        }
    }, [open, defaultValue]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!value.trim()) return;
        onSubmit(value.trim());
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[420px]">
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <span className="size-6 rounded-[5px] bg-[var(--wa-tint)] text-[var(--wa)] flex items-center justify-center shrink-0">
                                <RotateCcw className="size-3.5" />
                            </span>
                            <span>{title}</span>
                        </DialogTitle>
                        {description && (
                            <DialogDescription className="leading-relaxed">
                                {description}
                            </DialogDescription>
                        )}
                    </DialogHeader>

                    <div className="space-y-1.5">
                        {label && (
                            <label className="text-[12px] font-semibold text-[var(--ink-2)] block">
                                {label} <span className="text-[var(--danger)]">*</span>
                            </label>
                        )}
                        <Input
                            type="text"
                            required
                            autoFocus
                            value={value}
                            onChange={(e) => setValue(e.target.value)}
                            placeholder={placeholder}
                        />
                    </div>

                    <DialogFooter className="gap-2 sm:gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={loading}
                            onClick={() => onOpenChange(false)}
                        >
                            {cancelText}
                        </Button>
                        <Button
                            type="submit"
                            variant={variant === 'destructive' ? 'destructive' : 'brand'}
                            size="sm"
                            disabled={loading || !value.trim()}
                        >
                            {loading && <Loader2 className="size-3.5 animate-spin" />}
                            {loading ? 'Memproses...' : confirmText}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
