import React, { useEffect, useState } from 'react';
import { useParams, Link, useSearchParams, useLocation } from 'react-router-dom';
import { assetApi, Asset } from '@/api/asset';
import { StatusIcon } from '@/components/status-icon';
import {
    Boxes,
    RefreshCw,
    AlertTriangle,
    MapPin,
    Tag,
    User,
    Wrench,
    ArrowRightLeft,
    ArchiveX,
    ArrowLeft,
    DoorOpen,
} from 'lucide-react';

export const PublicAssetScanPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const [searchParams] = useSearchParams();
    const location = useLocation();
    const state = location.state as { roomId?: number; roomName?: string } | null;
    const roomId = searchParams.get('room_id') || (state?.roomId ? String(state.roomId) : null);
    const roomName = state?.roomName;

    const [asset, setAsset] = useState<Asset | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>('');

    useEffect(() => {
        const fetchDetail = async () => {
            if (!id) return;
            try {
                setLoading(true);
                setError('');
                const res = await assetApi.getPublicAsset(id);
                if (res.data?.success) {
                    setAsset(res.data.data);
                } else {
                    setError('Data aset tidak ditemukan.');
                }
            } catch (err: any) {
                setError(err?.response?.data?.message || 'Aset tidak ditemukan atau gagal dimuat.');
            } finally {
                setLoading(false);
            }
        };
        fetchDetail();
    }, [id]);

    const formatCurrency = (val: number | undefined) =>
        new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(Number(val || 0));

    if (loading) {
        return (
            <div className="min-h-screen bg-neutral-100 dark:bg-neutral-950 flex items-center justify-center p-4">
                <div className="text-center text-xs font-mono text-neutral-500">
                    <RefreshCw className="size-5 animate-spin mx-auto mb-2" />
                    Memuat detail aset...
                </div>
            </div>
        );
    }

    if (error || !asset) {
        return (
            <div className="min-h-screen bg-neutral-100 dark:bg-neutral-950 flex items-center justify-center p-4">
                <div className="max-w-md w-full bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-6 text-center space-y-2">
                    <AlertTriangle className="size-8 text-rose-500 mx-auto" />
                    <h1 className="text-sm font-bold uppercase text-neutral-900 dark:text-white">
                        Aset Tidak Ditemukan
                    </h1>
                    <p className="text-xs text-neutral-500 font-mono">
                        {error || 'QR Code tidak valid atau aset telah dihapus.'}
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-neutral-100 dark:bg-neutral-950 py-6 px-3 sm:px-6">
            <div className="max-w-3xl mx-auto space-y-4">
                {/* Top Banner */}
                <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 overflow-hidden">
                    <div className="px-4 py-3 bg-neutral-900 text-white dark:bg-neutral-800 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                            {roomId && (
                                <Link
                                    to={`/public/aset/rooms/${roomId}`}
                                    className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold bg-white/15 hover:bg-white/25 text-white transition-colors"
                                    title="Kembali ke daftar aset ruangan"
                                >
                                    <ArrowLeft className="size-3.5" />
                                </Link>
                            )}
                            <Boxes className="size-4" />
                            <span className="text-xs font-bold uppercase tracking-wider">
                                Informasi Detail Aset
                            </span>
                        </div>
                    </div>

                    {/* Identity Header */}
                    <div className="p-4 border-b border-neutral-200 dark:border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                            <div className="text-xs font-mono font-bold text-neutral-500">
                                {asset.code}
                            </div>
                            <h1 className="text-lg font-bold text-neutral-900 dark:text-white mt-0.5">
                                {asset.name}
                            </h1>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-xs font-mono font-bold uppercase">
                                <StatusIcon status={asset.status} />
                                <span>{asset.status}</span>
                            </div>
                            <span className="px-2.5 py-1 border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-xs font-mono uppercase">
                                Kondisi: {asset.condition || '-'}
                            </span>
                        </div>
                    </div>

                    {/* Key Financials */}
                    <div className="p-4 grid grid-cols-2 sm:grid-cols-4 gap-4 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/30 text-xs">
                        <div>
                            <span className="text-[10px] font-bold uppercase text-neutral-500 block">
                                Harga Perolehan
                            </span>
                            <div className="font-mono font-bold text-neutral-900 dark:text-white mt-0.5">
                                {formatCurrency(asset.purchase_cost)}
                            </div>
                            <div className="text-[10px] font-mono text-neutral-400 mt-0.5">
                                Tgl: {asset.purchase_date?.slice(0, 10) || '-'}
                            </div>
                        </div>
                        <div>
                            <span className="text-[10px] font-bold uppercase text-rose-600 dark:text-rose-400 block">
                                Akumulasi Penyusutan
                            </span>
                            <div className="font-mono font-bold text-rose-600 dark:text-rose-400 mt-0.5">
                                {formatCurrency(asset.accumulated_depreciation)}
                            </div>
                        </div>
                        <div>
                            <span className="text-[10px] font-bold uppercase text-emerald-600 dark:text-emerald-400 block">
                                Nilai Buku Saat Ini
                            </span>
                            <div className="font-mono font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                                {formatCurrency(asset.book_value)}
                            </div>
                        </div>
                        <div>
                            <span className="text-[10px] font-bold uppercase text-neutral-500 block">
                                Masa Manfaat
                            </span>
                            <div className="font-mono font-bold text-neutral-900 dark:text-white mt-0.5">
                                {asset.useful_life_months} Bulan
                            </div>
                        </div>
                    </div>

                    {/* Specifications & Placement */}
                    <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                        <div className="space-y-2.5">
                            <div className="flex items-start gap-2">
                                <Tag className="size-3.5 text-neutral-400 mt-0.5 shrink-0" />
                                <div>
                                    <span className="text-[10px] font-bold uppercase text-neutral-400 block">
                                        Kategori Aset
                                    </span>
                                    <span className="font-semibold text-neutral-900 dark:text-white">
                                        {asset.category ? `${asset.category.code ? `[${asset.category.code}] ` : ''}${asset.category.name}` : '-'}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-start gap-2">
                                <Boxes className="size-3.5 text-neutral-400 mt-0.5 shrink-0" />
                                <div>
                                    <span className="text-[10px] font-bold uppercase text-neutral-400 block">
                                        Merk / Model / Nomor Seri
                                    </span>
                                    <span className="font-semibold text-neutral-900 dark:text-white block">
                                        {[asset.brand, asset.model].filter(Boolean).join(' ') || '-'}
                                    </span>
                                    <span className="text-[11px] font-mono text-neutral-500">
                                        SN: {asset.serial_number || '-'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2.5">
                            <div className="flex items-start gap-2">
                                <MapPin className="size-3.5 text-neutral-400 mt-0.5 shrink-0" />
                                <div>
                                    <span className="text-[10px] font-bold uppercase text-neutral-400 block">
                                        Unit & Ruangan / Lokasi
                                    </span>
                                    <span className="font-semibold text-neutral-900 dark:text-white block">
                                        {asset.department?.name || 'Gudang Pusat / Bebas'}
                                    </span>
                                    <span className="text-[11px] text-neutral-500">
                                        Ruangan: {asset.location || '-'}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-start gap-2">
                                <User className="size-3.5 text-neutral-400 mt-0.5 shrink-0" />
                                <div>
                                    <span className="text-[10px] font-bold uppercase text-neutral-400 block">
                                        Penanggung Jawab (PIC) & Vendor
                                    </span>
                                    <span className="font-semibold text-neutral-900 dark:text-white block">
                                        PIC: {asset.assigned_to || '-'}
                                    </span>
                                    <span className="text-[11px] text-neutral-500">
                                        Vendor: {asset.vendor_supplier || '-'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {asset.notes && (
                            <div className="sm:col-span-2 border-t border-neutral-100 dark:border-neutral-800 pt-3">
                                <span className="text-[10px] font-bold uppercase text-neutral-400 block mb-1">
                                    Catatan Tambahan
                                </span>
                                <p className="text-neutral-700 dark:text-neutral-300 whitespace-pre-wrap">
                                    {asset.notes}
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Maintenance History */}
                <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 overflow-hidden text-xs">
                    <div className="px-4 py-2.5 bg-neutral-50 dark:bg-neutral-800/60 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
                        <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-200">
                            <Wrench className="size-3.5 text-blue-600" />
                            <span>Riwayat Pemeliharaan (Maintenance)</span>
                        </div>
                        <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                            {asset.maintenances?.length || 0} Data
                        </span>
                    </div>
                    {!asset.maintenances || asset.maintenances.length === 0 ? (
                        <div className="p-4 text-center text-neutral-400 font-mono">
                            Belum ada riwayat pemeliharaan.
                        </div>
                    ) : (
                        <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
                            {asset.maintenances.map((m) => (
                                <div key={m.id} className="p-3.5 space-y-1.5">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div className="flex items-center gap-2">
                                            <StatusIcon status={m.status} />
                                            <span className="font-mono font-bold text-neutral-900 dark:text-white">
                                                {m.maintenance_date?.slice(0, 10) || '-'}
                                            </span>
                                            <span className="px-1.5 py-0.5 text-[10px] font-mono uppercase bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700">
                                                {m.type || m.service_type || 'Servis'}
                                            </span>
                                        </div>
                                        <span className="font-mono font-bold text-neutral-900 dark:text-white">
                                            {formatCurrency(m.cost)}
                                        </span>
                                    </div>
                                    {m.description && (
                                        <p className="text-neutral-700 dark:text-neutral-300">
                                            {m.description}
                                        </p>
                                    )}
                                    <div className="text-[11px] text-neutral-500 flex flex-wrap gap-x-4 gap-y-0.5">
                                        <span>Vendor: {m.vendor_name || m.vendor || '-'}</span>
                                        <span>Teknisi: {m.performed_by || m.technician || '-'}</span>
                                        {m.next_maintenance_date && (
                                            <span>Jadwal Berikutnya: {m.next_maintenance_date.slice(0, 10)}</span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Transfer / Mutasi History */}
                <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 overflow-hidden text-xs">
                    <div className="px-4 py-2.5 bg-neutral-50 dark:bg-neutral-800/60 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
                        <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-200">
                            <ArrowRightLeft className="size-3.5 text-indigo-600" />
                            <span>Riwayat Mutasi / Transfer</span>
                        </div>
                        <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                            {asset.transfers?.length || 0} Data
                        </span>
                    </div>
                    {!asset.transfers || asset.transfers.length === 0 ? (
                        <div className="p-4 text-center text-neutral-400 font-mono">
                            Belum ada riwayat mutasi/transfer.
                        </div>
                    ) : (
                        <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
                            {asset.transfers.map((t) => (
                                <div key={t.id} className="p-3.5 space-y-1.5">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div className="flex items-center gap-2">
                                            <StatusIcon status={t.status} />
                                            <span className="font-mono font-bold text-neutral-900 dark:text-white">
                                                {t.transfer_date?.slice(0, 10) || '-'}
                                            </span>
                                            {t.transfer_number && (
                                                <span className="text-[10px] font-mono text-neutral-500">
                                                    ({t.transfer_number})
                                                </span>
                                            )}
                                        </div>
                                        <span className="text-[11px] font-mono text-neutral-500">
                                            Penerima: {t.received_by || '-'}
                                        </span>
                                    </div>
                                    <div className="text-neutral-800 dark:text-neutral-200 font-medium">
                                        <span>
                                            {[t.from_department?.name, t.from_location].filter(Boolean).join(' • ') || 'Asal -'}
                                        </span>
                                        <span className="mx-2 text-neutral-400">→</span>
                                        <span className="font-bold">
                                            {[t.to_department?.name, t.to_location].filter(Boolean).join(' • ') || 'Tujuan -'}
                                        </span>
                                    </div>
                                    {(t.reason || t.notes) && (
                                        <p className="text-[11px] text-neutral-500">
                                            {t.reason || t.notes}
                                        </p>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Disposal History */}
                <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 overflow-hidden text-xs">
                    <div className="px-4 py-2.5 bg-neutral-50 dark:bg-neutral-800/60 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
                        <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-200">
                            <ArchiveX className="size-3.5 text-rose-600" />
                            <span>Riwayat Pelepasan (Disposal)</span>
                        </div>
                        <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                            {asset.disposals?.length || 0} Data
                        </span>
                    </div>
                    {!asset.disposals || asset.disposals.length === 0 ? (
                        <div className="p-4 text-center text-neutral-400 font-mono">
                            Belum ada riwayat disposal.
                        </div>
                    ) : (
                        <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
                            {asset.disposals.map((d) => (
                                <div key={d.id} className="p-3.5 space-y-1.5">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div className="flex items-center gap-2">
                                            <StatusIcon status={d.status} />
                                            <span className="font-mono font-bold text-neutral-900 dark:text-white">
                                                {d.disposal_date?.slice(0, 10) || '-'}
                                            </span>
                                            <span className="px-1.5 py-0.5 text-[10px] font-mono uppercase bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700">
                                                {d.disposal_type}
                                            </span>
                                            {d.disposal_number && (
                                                <span className="text-[10px] font-mono text-neutral-500">
                                                    ({d.disposal_number})
                                                </span>
                                            )}
                                        </div>
                                        <span className="font-mono font-bold text-neutral-900 dark:text-white">
                                            Nilai Jual: {formatCurrency(d.sale_price ?? d.sale_proceeds)}
                                        </span>
                                    </div>
                                    {d.reason && (
                                        <p className="text-neutral-700 dark:text-neutral-300">
                                            Alasan: {d.reason}
                                        </p>
                                    )}
                                    {(d.recipient || d.disposal_to) && (
                                        <div className="text-[11px] text-neutral-500">
                                            Penerima / Pembeli: {d.recipient || d.disposal_to}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PublicAssetScanPage;
