import React, { useEffect, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import api from '@/api/client';
import { assetApi, AssetRoom } from '@/api/asset';
import { Button } from '@/components/ui/button';
import { BarcodeCard } from '@/components/aset/barcode-card';
import { Can } from '@/components/can';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { DoorOpen, ArrowLeft, Edit3, RefreshCw, Printer } from 'lucide-react';

export const AssetRoomShow: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [room, setRoom] = useState<AssetRoom | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [printingAll, setPrintingAll] = useState<boolean>(false);

    useEffect(() => {
        const fetchDetail = async () => {
            if (!id) return;
            try {
                setLoading(true);
                const res = await assetApi.getRoom(id);
                if (res.data?.success) {
                    setRoom(res.data.data);
                }
            } catch (err) {
                toast.error('Gagal memuat rincian ruangan');
                navigate('/rooms');
            } finally {
                setLoading(false);
            }
        };

        fetchDetail();
    }, [id, navigate]);

    const breadcrumbs = [
        { title: 'Pengaturan', href: '/users' },
        { title: 'Master Ruangan', href: '/rooms' },
        { title: 'Detail Ruangan' },
    ];

    if (loading) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <div className="w-full border border-neutral-200 dark:border-neutral-800 rounded-none bg-white dark:bg-neutral-950 p-12 text-center text-xs text-neutral-500 font-mono">
                    <RefreshCw className="size-4 animate-spin mx-auto mb-2" />
                    Memuat detail ruangan...
                </div>
            </AppLayout>
        );
    }

    if (!room) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <div className="p-8 text-center text-xs font-mono text-neutral-500">
                    Data ruangan tidak ditemukan.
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
                            <Link to="/rooms">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-8 w-8 p-0 rounded-none border border-neutral-200 dark:border-neutral-800 shadow-none"
                                    title="Kembali"
                                >
                                    <ArrowLeft className="size-4" />
                                </Button>
                            </Link>
                            <div className="size-8 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 flex items-center justify-center shrink-0">
                                <DoorOpen className="size-4" />
                            </div>
                            <div>
                                <div className="flex items-center gap-2">
                                    <h1 className="text-sm font-bold uppercase tracking-tight text-neutral-900 dark:text-white">
                                        {room.name}
                                    </h1>
                                    <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-neutral-100 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700">
                                        {room.code}
                                    </span>
                                </div>
                                <p className="text-xs text-neutral-500 font-mono mt-0.5">
                                    {[room.building, room.floor].filter(Boolean).join(' • ') || 'Lokasi gedung/lantai belum diisi'}
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={printingAll || (room.assets_count || 0) === 0}
                                onClick={async () => {
                                    try {
                                        setPrintingAll(true);
                                        const res = await api.get(`/aset/rooms/${room.id}/assets-labels-pdf`, {
                                            params: { origin: window.location.origin },
                                            responseType: 'blob',
                                        });
                                        const blobUrl = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
                                        window.open(blobUrl, '_blank', 'noopener,noreferrer');
                                    } catch (err: any) {
                                        toast.error(err?.response?.data?.message || 'Gagal membuat PDF label aset ruangan');
                                    } finally {
                                        setPrintingAll(false);
                                    }
                                }}
                                className="rounded-none h-8 px-3 text-xs font-semibold gap-1.5 shadow-none border-neutral-200 dark:border-neutral-800"
                                title={(room.assets_count || 0) === 0 ? 'Belum ada aset di ruangan ini' : 'Cetak semua label aset di ruangan ini (A4 4×6)'}
                            >
                                <Printer className="size-3.5" />
                                <span>
                                    {printingAll
                                        ? 'Menyiapkan PDF...'
                                        : `Cetak Semua Aset Ruangan (${room.assets_count || 0})`}
                                </span>
                            </Button>
                            <Can permission={['aset.rooms.edit', 'aset.assets.edit']}>
                                <Link to={`/rooms/${room.id}/edit`}>
                                    <Button
                                        size="sm"
                                        className="bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 hover:bg-neutral-800 rounded-none h-8 px-3 text-xs font-semibold gap-1.5 shadow-none"
                                    >
                                        <Edit3 className="size-3.5" />
                                        <span>Edit Ruangan</span>
                                    </Button>
                                </Link>
                            </Can>
                        </div>
                    </div>

                    {/* Barcode / QR Code Ruangan */}
                    <BarcodeCard
                        title="Barcode / QR Code Ruangan"
                        code={room.code}
                        name={room.name}
                        subtitle={[room.building, room.floor].filter(Boolean).join(' • ') || undefined}
                        scanPath={`/public/aset/rooms/${room.id}`}
                        pdfPath={`/aset/rooms/${room.id}/label-pdf`}
                    />

                    {/* Detail Grid */}
                    <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                        <div>
                            <span className="text-[10px] uppercase font-bold text-neutral-400 block mb-1">
                                Unit / Departemen
                            </span>
                            <div className="font-semibold text-neutral-900 dark:text-white">
                                {room.department?.name || '-'}
                            </div>
                        </div>

                        <div>
                            <span className="text-[10px] uppercase font-bold text-neutral-400 block mb-1">
                                Gedung / Area
                            </span>
                            <div className="font-semibold text-neutral-900 dark:text-white">
                                {room.building || '-'}
                            </div>
                        </div>

                        <div>
                            <span className="text-[10px] uppercase font-bold text-neutral-400 block mb-1">
                                Lantai
                            </span>
                            <div className="font-semibold text-neutral-900 dark:text-white">
                                {room.floor || '-'}
                            </div>
                        </div>

                        <div>
                            <span className="text-[10px] uppercase font-bold text-neutral-400 block mb-1">
                                Status & Jumlah Aset
                            </span>
                            <div className="font-mono font-bold text-neutral-900 dark:text-white">
                                {room.is_active ? 'AKTIF' : 'NONAKTIF'} • {room.assets_count || 0} Aset
                            </div>
                        </div>

                        {room.description && (
                            <div className="md:col-span-2 lg:col-span-4 border-t border-neutral-100 dark:border-neutral-900 pt-3">
                                <span className="text-[10px] uppercase font-bold text-neutral-400 block mb-1">
                                    Keterangan
                                </span>
                                <p className="text-neutral-700 dark:text-neutral-300 whitespace-pre-wrap">
                                    {room.description}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
};

export default AssetRoomShow;

