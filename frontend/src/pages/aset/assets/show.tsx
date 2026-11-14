import React, { useEffect, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { assetApi, Asset, AssetDepreciation, AssetMaintenance, AssetTransfer, AssetDisposal } from '@/api/asset';
import { Button } from '@/components/ui/button';
import { Can } from '@/components/can';
import { DataTable, Column } from '@/components/data-table';
import { StatusIcon } from '@/components/status-icon';
import { BarcodeCard } from '@/components/aset/barcode-card';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
    Boxes,
    ArrowLeft,
    Edit,
    Calendar,
    DollarSign,
    TrendingDown,
    Wrench,
    ArrowRightLeft,
    ArchiveX,
    Trash2,
    RefreshCw,
    Eye,
    CheckCircle,
    XCircle,
} from 'lucide-react';

export const AssetShow: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [asset, setAsset] = useState<Asset | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [activeTab, setActiveTab] = useState<'depreciation' | 'maintenance' | 'transfers' | 'disposals'>('depreciation');

    const fetchAsset = async () => {
        if (!id) return;
        try {
            setLoading(true);
            const res = await assetApi.getAsset(id);
            if (res.data?.success) {
                setAsset(res.data.data);
            }
        } catch (err) {
            toast.error('Gagal memuat detail aset');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAsset();
    }, [id]);

    const handleApproveTransfer = async (transferId: number) => {
        try {
            await assetApi.approveTransfer(transferId);
            toast.success('Mutasi aset disetujui dan lokasi aset telah diperbarui');
            fetchAsset();
        } catch (err: any) {
            toast.error(err?.response?.data?.message || 'Gagal menyetujui mutasi aset');
        }
    };

    const handleRejectTransfer = async (transferId: number) => {
        try {
            await assetApi.rejectTransfer(transferId);
            toast.success('Mutasi aset telah ditolak');
            fetchAsset();
        } catch (err: any) {
            toast.error(err?.response?.data?.message || 'Gagal menolak mutasi aset');
        }
    };

    const handleApproveDisposal = async (disposalId: number) => {
        try {
            await assetApi.approveDisposal(disposalId);
            toast.success('Disposal aset disetujui dan status aset telah diperbarui');
            fetchAsset();
        } catch (err: any) {
            toast.error(err?.response?.data?.message || 'Gagal menyetujui disposal aset');
        }
    };

    const handleRejectDisposal = async (disposalId: number) => {
        try {
            await assetApi.rejectDisposal(disposalId);
            toast.success('Pengajuan disposal aset telah ditolak');
            fetchAsset();
        } catch (err: any) {
            toast.error(err?.response?.data?.message || 'Gagal menolak disposal aset');
        }
    };

    const formatCurrency = (val: number | undefined) => {
        const num = Number(val || 0);
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(num);
    };

    const breadcrumbs = [
        { title: 'Aset', href: '/aset' },
        { title: 'Daftar Aset', href: '/aset/assets' },
        { title: 'Detail Aset' },
    ];

    if (loading) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <div className="w-full border border-neutral-200 dark:border-neutral-800 rounded-none bg-white dark:bg-neutral-950 p-12 text-center text-xs text-neutral-500 font-mono">
                    <RefreshCw className="size-4 animate-spin mx-auto mb-2" />
                    Memuat data aset tetap...
                </div>
            </AppLayout>
        );
    }

    if (!asset) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <div className="p-8 text-center text-xs font-mono text-neutral-500">
                    Aset tidak ditemukan.
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <div className="w-full max-w-full space-y-4">
                <div className="w-full border border-neutral-200 dark:border-neutral-800 rounded-none bg-white dark:bg-neutral-950 overflow-hidden shadow-none">
                    {/* Header Bar */}
                    <div className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950">
                        <div className="flex items-center gap-2.5">
                            <Link to="/aset/assets">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-8 w-8 p-0 rounded-none border border-neutral-200 dark:border-neutral-800"
                                    title="Kembali"
                                >
                                    <ArrowLeft className="size-4" />
                                </Button>
                            </Link>
                            <div className="size-8 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 flex items-center justify-center font-bold text-sm shrink-0">
                                <Boxes className="size-4" />
                            </div>
                            <div>
                                <div className="flex items-center gap-2">
                                    <h1 className="text-sm font-bold uppercase tracking-tight text-neutral-900 dark:text-white">
                                        {asset.code}
                                    </h1>
                                    <span
                                        className={cn(
                                            'px-2 py-0.5 text-[10px] font-mono font-semibold uppercase tracking-wider rounded-none border',
                                            asset.status?.toUpperCase() === 'ACTIVE'
                                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border-emerald-300 dark:border-emerald-800'
                                                : asset.status?.toUpperCase() === 'MAINTENANCE'
                                                ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border-amber-300 dark:border-amber-800'
                                                : asset.status?.toUpperCase() === 'DISPOSED'
                                                ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400 border-rose-300 dark:border-rose-800'
                                                : 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400 border-neutral-300 dark:border-neutral-700'
                                        )}
                                    >
                                        {asset.status}
                                    </span>
                                    <span className="px-2 py-0.5 text-[10px] font-mono uppercase bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300 border border-neutral-300 dark:border-neutral-700">
                                        Kondisi: {asset.condition}
                                    </span>
                                </div>
                                <p className="text-xs text-neutral-500 font-mono mt-0.5">
                                    {asset.name}
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            {asset.status?.toUpperCase() !== 'DISPOSED' && (
                                <>
                                    <Can permission="aset.maintenances.create">
                                        <Link to={`/aset/assets/${asset.id}/maintenance/create`}>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="h-8 rounded-none border border-blue-200 text-blue-700 bg-blue-50/40 hover:bg-blue-100/60 dark:border-blue-800 dark:text-blue-400 text-xs px-2.5 gap-1.5 shadow-none"
                                            >
                                                <Wrench className="size-3.5" />
                                                <span>Maintenance</span>
                                            </Button>
                                        </Link>
                                    </Can>
                                    <Can permission="aset.transfers.create">
                                        <Link to={`/aset/assets/${asset.id}/transfer/create`}>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="h-8 rounded-none border border-indigo-200 text-indigo-700 bg-indigo-50/40 hover:bg-indigo-100/60 dark:border-indigo-800 dark:text-indigo-400 text-xs px-2.5 gap-1.5 shadow-none"
                                            >
                                                <ArrowRightLeft className="size-3.5" />
                                                <span>Transfer</span>
                                            </Button>
                                        </Link>
                                    </Can>
                                    <Can permission="aset.disposals.create">
                                        <Link to={`/aset/assets/${asset.id}/disposal/create`}>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="h-8 rounded-none border border-orange-200 text-orange-700 bg-orange-50/40 hover:bg-orange-100/60 dark:border-orange-800 dark:text-orange-400 text-xs px-2.5 gap-1.5 shadow-none"
                                            >
                                                <ArchiveX className="size-3.5" />
                                                <span>Disposal</span>
                                            </Button>
                                        </Link>
                                    </Can>
                                </>
                            )}
                            <Can permission="aset.assets.edit">
                                <Link to={`/aset/assets/${asset.id}/edit`}>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-8 rounded-none border border-neutral-200 dark:border-neutral-800 text-xs px-2.5 gap-1.5 shadow-none"
                                    >
                                        <Edit className="size-3.5" />
                                        <span>Ubah Data</span>
                                    </Button>
                                </Link>
                            </Can>
                        </div>
                    </div>

                    {/* Barcode / QR Code Aset */}
                    <BarcodeCard
                        title="Barcode / QR Code Aset"
                        code={asset.code}
                        name={asset.name}
                        subtitle={asset.location ? `Lokasi: ${asset.location}` : undefined}
                        scanPath={`/public/aset/assets/${asset.id}`}
                        pdfPath={`/aset/assets/${asset.id}/label-pdf`}
                    />

                    {/* Metadata Strip (Clean, Flat, No nested border cards) */}
                    <div className="p-4 grid grid-cols-2 sm:grid-cols-4 gap-4 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/20 text-xs">
                        <div>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 block mb-0.5">
                                Harga Perolehan
                            </span>
                            <div className="text-sm font-bold font-mono text-neutral-900 dark:text-white">
                                {formatCurrency(asset.purchase_cost)}
                            </div>
                            <div className="text-[10px] text-neutral-400 font-mono mt-0.5">
                                Tgl: {asset.purchase_date?.slice(0, 10)}
                            </div>
                        </div>

                        <div>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 block mb-0.5">
                                Akumulasi Penyusutan
                            </span>
                            <div className="text-sm font-bold font-mono text-rose-600 dark:text-rose-400">
                                {formatCurrency(asset.accumulated_depreciation)}
                            </div>
                            <div className="text-[10px] text-neutral-400 font-mono mt-0.5">
                                {asset.last_depreciation_date ? `s.d ${asset.last_depreciation_date.slice(0, 10)}` : 'Belum disusutkan'}
                            </div>
                        </div>

                        <div>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block mb-0.5">
                                Nilai Buku Saat Ini
                            </span>
                            <div className="text-sm font-bold font-mono text-emerald-600 dark:text-emerald-400">
                                {formatCurrency(asset.book_value)}
                            </div>
                            <div className="text-[10px] text-neutral-400 font-mono mt-0.5">
                                Residu: {formatCurrency(asset.residual_value)}
                            </div>
                        </div>

                        <div>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 block mb-0.5">
                                Umur & Tarif
                            </span>
                            <div className="text-sm font-bold font-mono text-neutral-900 dark:text-white">
                                {asset.useful_life_months} Bulan
                            </div>
                            <div className="text-[10px] text-neutral-400 font-mono mt-0.5">
                                {Math.round(asset.useful_life_months / 12 * 10) / 10} Thn • {asset.depreciation_rate}% / Thn
                            </div>
                        </div>
                    </div>

                    {/* Metadata & Specs Grid */}
                    <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 border-b border-neutral-200 dark:border-neutral-800 text-xs">
                        <div>
                            <span className="text-[10px] uppercase font-bold text-neutral-400 block mb-1">
                                Klasifikasi & Kategori
                            </span>
                            <div className="font-semibold text-neutral-900 dark:text-white">
                                {asset.category?.name || '-'}
                            </div>
                            <div className="text-neutral-500 font-mono text-[11px]">
                                {asset.category?.depreciation_method || 'straight_line'}
                            </div>
                        </div>

                        <div>
                            <span className="text-[10px] uppercase font-bold text-neutral-400 block mb-1">
                                Merk / Model / Seri
                            </span>
                            <div className="font-semibold text-neutral-900 dark:text-white">
                                {[asset.brand, asset.model].filter(Boolean).join(' ') || '-'}
                            </div>
                            <div className="text-neutral-500 font-mono text-[11px]">
                                {asset.serial_number ? `SN: ${asset.serial_number}` : 'SN: -'}
                            </div>
                        </div>

                        <div>
                            <span className="text-[10px] uppercase font-bold text-neutral-400 block mb-1">
                                Penempatan & Lokasi
                            </span>
                            <div className="font-semibold text-neutral-900 dark:text-white">
                                {asset.department?.name || 'Gudang Pusat / Bebas'}
                            </div>
                            <div className="text-neutral-500 text-[11px]">
                                {asset.location || 'Lokasi belum dispesifikasi'}
                            </div>
                        </div>

                        <div>
                            <span className="text-[10px] uppercase font-bold text-neutral-400 block mb-1">
                                Pengadaan & PIC
                            </span>
                            <div className="font-semibold text-neutral-900 dark:text-white">
                                PIC: {asset.assigned_to || '-'}
                            </div>
                            <div className="text-neutral-500 text-[11px]">
                                Vendor: {asset.vendor_supplier || '-'}
                            </div>
                        </div>
                    </div>

                    {/* Tab Navigation */}
                    <div className="border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/30 px-4 flex items-center gap-4 text-xs font-semibold">
                        <button
                            type="button"
                            onClick={() => setActiveTab('depreciation')}
                            className={cn(
                                'py-3 border-b-2 font-mono flex items-center gap-1.5 transition-colors',
                                activeTab === 'depreciation'
                                    ? 'border-neutral-900 dark:border-white text-neutral-900 dark:text-white font-bold'
                                    : 'border-transparent text-neutral-500 hover:text-neutral-900'
                            )}
                        >
                            <TrendingDown className="size-3.5" />
                            <span>Jadwal & Histori Penyusutan</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setActiveTab('maintenance')}
                            className={cn(
                                'py-3 border-b-2 font-mono flex items-center gap-1.5 transition-colors',
                                activeTab === 'maintenance'
                                    ? 'border-neutral-900 dark:border-white text-neutral-900 dark:text-white font-bold'
                                    : 'border-transparent text-neutral-500 hover:text-neutral-900'
                            )}
                        >
                            <Wrench className="size-3.5" />
                            <span>Histori Pemeliharaan</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setActiveTab('transfers')}
                            className={cn(
                                'py-3 border-b-2 font-mono flex items-center gap-1.5 transition-colors',
                                activeTab === 'transfers'
                                    ? 'border-neutral-900 dark:border-white text-neutral-900 dark:text-white font-bold'
                                    : 'border-transparent text-neutral-500 hover:text-neutral-900'
                            )}
                        >
                            <ArrowRightLeft className="size-3.5" />
                            <span>Riwayat Mutasi & Lokasi</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setActiveTab('disposals')}
                            className={cn(
                                'py-3 border-b-2 font-mono flex items-center gap-1.5 transition-colors',
                                activeTab === 'disposals'
                                    ? 'border-neutral-900 dark:border-white text-neutral-900 dark:text-white font-bold'
                                    : 'border-transparent text-neutral-500 hover:text-neutral-900'
                            )}
                        >
                            <ArchiveX className="size-3.5" />
                            <span>Riwayat Disposal / Penghapusan</span>
                        </button>
                    </div>

                    {/* Tab Content */}
                    <div>
                        {activeTab === 'depreciation' && (
                            <DataTable<AssetDepreciation>
                                noCard
                                data={asset.depreciations || []}
                                rowKey={(d) => d.id}
                                searchPlaceholder="Cari periode penyusutan..."
                                searchableFields={[(d) => d.period_date || '']}
                                emptyText="Belum ada jadwal atau riwayat eksekusi penyusutan untuk aset ini."
                                columns={[
                                    {
                                        key: 'period_date',
                                        label: 'Periode',
                                        className: 'font-mono text-xs',
                                        render: (d) => d.period_date?.slice(0, 7) || '-',
                                    },
                                    {
                                        key: 'depreciation_amount',
                                        label: 'Beban Penyusutan',
                                        className: 'text-right font-mono text-xs font-medium text-rose-600',
                                        render: (d) => formatCurrency(d.depreciation_amount),
                                    },
                                    {
                                        key: 'accumulated_depreciation',
                                        label: 'Akumulasi Penyusutan',
                                        className: 'text-right font-mono text-xs text-neutral-600 dark:text-neutral-400',
                                        render: (d) => formatCurrency(d.accumulated_depreciation),
                                    },
                                    {
                                        key: 'book_value',
                                        label: 'Nilai Buku Akhir',
                                        className: 'text-right font-mono text-xs font-bold text-neutral-900 dark:text-white',
                                        render: (d) => formatCurrency(d.book_value),
                                    },
                                    {
                                        key: 'status',
                                        label: 'Status',
                                        className: 'text-center',
                                        render: () => <StatusIcon status="POSTED" />,
                                    },
                                ] as Column<AssetDepreciation>[]}
                            />
                        )}

                        {activeTab === 'maintenance' && (
                            <DataTable<AssetMaintenance>
                                noCard
                                data={asset.maintenances || []}
                                rowKey={(m) => m.id}
                                searchPlaceholder="Cari jenis servis atau vendor..."
                                searchableFields={[
                                    (m) => m.service_type || m.type || '',
                                    (m) => m.vendor_name || m.vendor || '',
                                ]}
                                emptyText="Belum ada riwayat pemeliharaan tercatat."
                                columns={[
                                    {
                                        key: 'date',
                                        label: 'Tanggal',
                                        className: 'font-mono text-xs',
                                        render: (m) => m.maintenance_date?.slice(0, 10) || '-',
                                    },
                                    {
                                        key: 'type',
                                        label: 'Jenis Servis',
                                        className: 'font-mono text-xs font-semibold',
                                        render: (m) => m.service_type || m.type || '-',
                                    },
                                    {
                                        key: 'vendor',
                                        label: 'Vendor / Teknisi',
                                        className: 'font-mono text-xs',
                                        render: (m) => m.vendor_name || m.vendor || '-',
                                    },
                                    {
                                        key: 'cost',
                                        label: 'Biaya Servis',
                                        className: 'text-right font-mono text-xs',
                                        render: (m) => formatCurrency(m.cost),
                                    },
                                    {
                                        key: 'status',
                                        label: 'Status',
                                        className: 'text-center',
                                        render: (m) => <StatusIcon status={m.status} />,
                                    },
                                    {
                                        key: 'actions',
                                        label: 'Aksi',
                                        className: 'text-right',
                                        sortable: false,
                                        render: (m) => (
                                            <div className="inline-flex items-center gap-1">
                                                <Link to={`/aset/assets/maintenances/${m.id}`}>
                                                    <Button
                                                        variant="outline"
                                                        size="icon"
                                                        className="size-7 rounded-none border border-neutral-200 dark:border-neutral-800 p-0 shadow-none"
                                                        title="Lihat Detail"
                                                    >
                                                        <Eye className="size-3.5" />
                                                    </Button>
                                                </Link>
                                                <Can permission="aset.maintenances.edit">
                                                    <Link to={`/aset/assets/maintenances/${m.id}/edit`}>
                                                        <Button
                                                            variant="outline"
                                                            size="icon"
                                                            className="size-7 rounded-none border border-neutral-200 dark:border-neutral-800 p-0 shadow-none"
                                                            title="Edit"
                                                        >
                                                            <Edit className="size-3.5" />
                                                        </Button>
                                                    </Link>
                                                </Can>
                                            </div>
                                        ),
                                    },
                                ] as Column<AssetMaintenance>[]}
                            />
                        )}

                        {activeTab === 'transfers' && (
                            <DataTable<AssetTransfer>
                                noCard
                                data={asset.transfers || []}
                                rowKey={(t) => t.id}
                                searchPlaceholder="Cari no mutasi atau ruangan..."
                                searchableFields={[
                                    (t) => t.transfer_number || '',
                                    (t) => t.from_location || '',
                                    (t) => t.to_location || '',
                                    (t) => t.from_department?.name || '',
                                    (t) => t.to_department?.name || '',
                                ]}
                                emptyText="Belum ada riwayat mutasi aset."
                                columns={[
                                    {
                                        key: 'transfer_number',
                                        label: 'No Mutasi',
                                        className: 'font-mono text-xs font-bold',
                                        render: (t) => t.transfer_number,
                                    },
                                    {
                                        key: 'transfer_date',
                                        label: 'Tanggal',
                                        className: 'font-mono text-xs',
                                        render: (t) => t.transfer_date?.slice(0, 10) || '-',
                                    },
                                    {
                                        key: 'from',
                                        label: 'Dari Unit / Lokasi',
                                        className: 'font-mono text-xs',
                                        render: (t) =>
                                            [t.from_department?.name, t.from_location].filter(Boolean).join(' • ') || '-',
                                    },
                                    {
                                        key: 'to',
                                        label: 'Ke Unit / Lokasi',
                                        className: 'font-mono text-xs',
                                        render: (t) =>
                                            [t.to_department?.name, t.to_location].filter(Boolean).join(' • ') || '-',
                                    },
                                    {
                                        key: 'status',
                                        label: 'Status',
                                        className: 'text-center',
                                        render: (t) => <StatusIcon status={t.status} />,
                                    },
                                    {
                                        key: 'actions',
                                        label: 'Aksi',
                                        className: 'text-right',
                                        sortable: false,
                                        render: (t) => (
                                            <div className="inline-flex items-center gap-1">
                                                {t.status?.toLowerCase() === 'pending' && (
                                                    <Can permission="aset.transfers.approve">
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="icon"
                                                            onClick={() => handleApproveTransfer(t.id)}
                                                            className="size-7 rounded-none border border-emerald-300 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-800 dark:text-emerald-400 dark:hover:bg-emerald-950/40 p-0 shadow-none"
                                                            title="Setujui Mutasi"
                                                        >
                                                            <CheckCircle className="size-3.5" />
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="icon"
                                                            onClick={() => handleRejectTransfer(t.id)}
                                                            className="size-7 rounded-none border border-rose-300 text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-400 dark:hover:bg-rose-950/40 p-0 shadow-none"
                                                            title="Tolak Mutasi"
                                                        >
                                                            <XCircle className="size-3.5" />
                                                        </Button>
                                                    </Can>
                                                )}
                                                <Link to={`/aset/assets/transfers/${t.id}`}>
                                                    <Button
                                                        variant="outline"
                                                        size="icon"
                                                        className="size-7 rounded-none border border-neutral-200 dark:border-neutral-800 p-0 shadow-none"
                                                        title="Lihat Detail"
                                                    >
                                                        <Eye className="size-3.5" />
                                                    </Button>
                                                </Link>
                                                {t.status?.toLowerCase() === 'pending' && (
                                                    <Can permission="aset.transfers.edit">
                                                        <Link to={`/aset/assets/transfers/${t.id}/edit`}>
                                                            <Button
                                                                variant="outline"
                                                                size="icon"
                                                                className="size-7 rounded-none border border-neutral-200 dark:border-neutral-800 p-0 shadow-none"
                                                                title="Edit"
                                                            >
                                                                <Edit className="size-3.5" />
                                                            </Button>
                                                        </Link>
                                                    </Can>
                                                )}
                                            </div>
                                        ),
                                    },
                                ] as Column<AssetTransfer>[]}
                            />
                        )}

                        {activeTab === 'disposals' && (
                            <DataTable<AssetDisposal>
                                noCard
                                data={asset.disposals || []}
                                rowKey={(d) => d.id}
                                searchPlaceholder="Cari no disposal, jenis, atau alasan..."
                                searchableFields={[
                                    (d) => d.disposal_number || '',
                                    (d) => d.disposal_type || '',
                                    (d) => d.reason || '',
                                ]}
                                emptyText="Belum ada riwayat pengajuan disposal untuk aset ini."
                                columns={[
                                    {
                                        key: 'disposal_number',
                                        label: 'No Disposal',
                                        className: 'font-mono text-xs font-bold',
                                        render: (d) => d.disposal_number,
                                    },
                                    {
                                        key: 'disposal_date',
                                        label: 'Tanggal',
                                        className: 'font-mono text-xs',
                                        render: (d) => d.disposal_date?.slice(0, 10) || '-',
                                    },
                                    {
                                        key: 'disposal_type',
                                        label: 'Metode',
                                        className: 'font-mono text-xs uppercase',
                                        render: (d) => d.disposal_type || '-',
                                    },
                                    {
                                        key: 'sale_proceeds',
                                        label: 'Nilai Jual',
                                        className: 'text-right font-mono text-xs',
                                        render: (d) => formatCurrency(d.sale_proceeds),
                                    },
                                    {
                                        key: 'reason',
                                        label: 'Alasan',
                                        className: 'font-mono text-xs',
                                        render: (d) => d.reason || '-',
                                    },
                                    {
                                        key: 'status',
                                        label: 'Status',
                                        className: 'text-center',
                                        render: (d) => <StatusIcon status={d.status} />,
                                    },
                                    {
                                        key: 'actions',
                                        label: 'Aksi',
                                        className: 'text-right',
                                        sortable: false,
                                        render: (d) => (
                                            <div className="inline-flex items-center gap-1">
                                                {d.status?.toLowerCase() === 'pending' && (
                                                    <Can permission="aset.disposals.approve">
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="icon"
                                                            onClick={() => handleApproveDisposal(d.id)}
                                                            className="size-7 rounded-none border border-emerald-300 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-800 dark:text-emerald-400 dark:hover:bg-emerald-950/40 p-0 shadow-none"
                                                            title="Setujui Disposal"
                                                        >
                                                            <CheckCircle className="size-3.5" />
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="icon"
                                                            onClick={() => handleRejectDisposal(d.id)}
                                                            className="size-7 rounded-none border border-rose-300 text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-400 dark:hover:bg-rose-950/40 p-0 shadow-none"
                                                            title="Tolak Disposal"
                                                        >
                                                            <XCircle className="size-3.5" />
                                                        </Button>
                                                    </Can>
                                                )}
                                                <Link to={`/aset/assets/disposals/${d.id}`}>
                                                    <Button
                                                        variant="outline"
                                                        size="icon"
                                                        className="size-7 rounded-none border border-neutral-200 dark:border-neutral-800 p-0 shadow-none"
                                                        title="Lihat Detail"
                                                    >
                                                        <Eye className="size-3.5" />
                                                    </Button>
                                                </Link>
                                            </div>
                                        ),
                                    },
                                ] as Column<AssetDisposal>[]}
                            />
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
};

export default AssetShow;
