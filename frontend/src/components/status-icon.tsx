import React from 'react';
import {
    ArchiveX,
    CheckCircle2,
    Clock,
    FileEdit,
    HelpCircle,
    Send,
    Wrench,
    XCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatusIconProps {
    status: string | boolean | null | undefined;
    label?: string;
    className?: string;
}

export const StatusIcon: React.FC<StatusIconProps> = ({ status, label, className }) => {
    const raw = typeof status === 'boolean' ? (status ? 'active' : 'inactive') : String(status || '').trim();
    const norm = raw.toLowerCase();
    const tooltip = label || (typeof status === 'boolean' ? (status ? 'Aktif' : 'Nonaktif') : raw.toUpperCase() || '-');

    let Icon = HelpCircle;
    let colorClass = 'text-neutral-400';

    if (
        norm === 'active' ||
        norm === 'aktif' ||
        norm === 'approved' ||
        norm === 'disetujui' ||
        norm === 'posted' ||
        norm === 'completed' ||
        norm === 'selesai' ||
        norm === 'received' ||
        norm === 'diterima' ||
        norm === 'paid' ||
        norm === 'lunas' ||
        norm === 'closed' ||
        norm === 'normal' ||
        norm === 'aman' ||
        norm === 'tersedia' ||
        norm === 'matched' ||
        norm === 'true'
    ) {
        Icon = CheckCircle2;
        colorClass = 'text-emerald-600 dark:text-emerald-400';
    } else if (norm === 'disposed') {
        Icon = ArchiveX;
        colorClass = 'text-rose-600 dark:text-rose-400';
    } else if (
        norm === 'rejected' ||
        norm === 'ditolak' ||
        norm === 'cancelled' ||
        norm === 'dibatalkan' ||
        norm === 'batal' ||
        norm === 'void' ||
        norm === 'inactive' ||
        norm === 'nonaktif' ||
        norm === 'non-aktif' ||
        norm === 'habis' ||
        norm === 'false'
    ) {
        Icon = XCircle;
        colorClass = norm === 'inactive' || norm === 'nonaktif' || norm === 'non-aktif' || norm === 'false'
            ? 'text-neutral-400 dark:text-neutral-500'
            : 'text-rose-600 dark:text-rose-400';
    } else if (norm === 'maintenance' || norm === 'perbaikan' || norm === 'in_progress') {
        Icon = Wrench;
        colorClass = 'text-amber-600 dark:text-amber-400';
    } else if (norm === 'submitted' || norm === 'diajukan' || norm === 'sent') {
        Icon = Send;
        colorClass = 'text-sky-600 dark:text-sky-400';
    } else if (norm === 'draft') {
        Icon = FileEdit;
        colorClass = 'text-neutral-500 dark:text-neutral-400';
    } else if (
        norm === 'pending' ||
        norm === 'menunggu' ||
        norm === 'scheduled' ||
        norm === 'terjadwal' ||
        norm === 'ordered' ||
        norm === 'partial' ||
        norm === 'menipis' ||
        norm === 'kritis' ||
        norm === 'unposted'
    ) {
        Icon = Clock;
        colorClass = 'text-amber-600 dark:text-amber-400';
    }

    return (
        <span
            className={cn('inline-flex items-center justify-center', colorClass, className)}
            title={tooltip}
            aria-label={tooltip}
        >
            <Icon className="size-4" />
        </span>
    );
};

export default StatusIcon;
