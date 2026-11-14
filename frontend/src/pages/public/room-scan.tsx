import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { assetApi, Asset, AssetRoom } from '@/api/asset';
import { StatusIcon } from '@/components/status-icon';
import { Input } from '@/components/ui/input';
import {
    DoorOpen,
    RefreshCw,
    AlertTriangle,
    Search,
    Boxes,
    ChevronRight,
    Building2,
} from 'lucide-react';

export const PublicRoomScanPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const [room, setRoom] = useState<AssetRoom | null>(null);
    const [assets, setAssets] = useState<Asset[]>([]);
    const [search, setSearch] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>('');

    useEffect(() => {
        const fetchDetail = async () => {
            if (!id) return;
            try {
                setLoading(true);
                setError('');
                const res = await assetApi.getPublicRoom(id);
                if (res.data?.success && res.data.data) {
                    setRoom(res.data.data.room);
                    setAssets(res.data.data.assets || []);
                } else {
                    setError('Data ruangan tidak ditemukan.');
                }
            } catch (err: any) {
                setError(err?.response?.data?.message || 'Ruangan tidak ditemukan atau gagal dimuat.');
            } finally {
                setLoading(false);
            }
        };
        fetchDetail();
    }, [id]);

    const filteredAssets = assets.filter((item) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
            item.code?.toLowerCase().includes(q) ||
            item.name?.toLowerCase().includes(q) ||
            item.brand?.toLowerCase().includes(q) ||
            item.serial_number?.toLowerCase().includes(q) ||
            item.assigned_to?.toLowerCase().includes(q)
        );
    });

    if (loading) {
        return (
            <div className="min-h-screen bg-neutral-100 dark:bg-neutral-950 flex items-center justify-center p-4">
                <div className="text-center text-xs font-mono text-neutral-500">
                    <RefreshCw className="size-5 animate-spin mx-auto mb-2" />
                    Memuat daftar aset ruangan...
                </div>
            </div>
        );
    }

    if (error || !room) {
        return (
            <div className="min-h-screen bg-neutral-100 dark:bg-neutral-950 flex items-center justify-center p-4">
                <div className="max-w-md w-full bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-6 text-center space-y-2">
                    <AlertTriangle className="size-8 text-rose-500 mx-auto" />
                    <h1 className="text-sm font-bold uppercase text-neutral-900 dark:text-white">
                        Ruangan Tidak Ditemukan
                    </h1>
                    <p className="text-xs text-neutral-500 font-mono">
                        {error || 'QR Code ruangan tidak valid.'}
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-neutral-100 dark:bg-neutral-950 py-6 px-3 sm:px-6">
            <div className="max-w-3xl mx-auto space-y-4">
                {/* Room Header Card */}
                <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 overflow-hidden">
                    <div className="px-4 py-3 bg-neutral-900 text-white dark:bg-neutral-800 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                            <DoorOpen className="size-4" />
                            <span className="text-xs font-bold uppercase tracking-wider">
                                Daftar Aset Ruangan
                            </span>
                        </div>
                    </div>

                    <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200 dark:border-neutral-800">
                        <div>
                            <div className="text-xs font-mono font-bold text-neutral-500">
                                {room.code}
                            </div>
                            <h1 className="text-lg font-bold text-neutral-900 dark:text-white mt-0.5">
                                {room.name}
                            </h1>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 mt-1">
                                <span className="inline-flex items-center gap-1">
                                    <Building2 className="size-3.5" />
                                    {room.department?.name || 'Umum'}
                                </span>
                                {(room.building || room.floor) && (
                                    <span className="font-mono">
                                        • {[room.building, room.floor].filter(Boolean).join(' • ')}
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="px-3 py-2 bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-center shrink-0">
                            <div className="text-lg font-mono font-bold text-neutral-900 dark:text-white">
                                {assets.length}
                            </div>
                            <div className="text-[10px] uppercase font-bold text-neutral-500">
                                Total Aset
                            </div>
                        </div>
                    </div>

                    {/* Search Bar */}
                    <div className="p-3 bg-neutral-50/50 dark:bg-neutral-900/40 border-b border-neutral-200 dark:border-neutral-800">
                        <div className="relative">
                            <Search className="size-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari kode, nama aset, merk, atau PIC..."
                                className="h-8 pl-8 text-xs rounded-none bg-white dark:bg-neutral-950"
                            />
                        </div>
                    </div>

                    {/* Asset List */}
                    <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
                        {filteredAssets.length === 0 ? (
                            <div className="p-8 text-center text-xs font-mono text-neutral-500">
                                <Boxes className="size-6 mx-auto mb-2 text-neutral-400" />
                                {assets.length === 0
                                    ? 'Belum ada aset yang ditempatkan di ruangan ini.'
                                    : 'Tidak ada aset yang cocok dengan pencarian.'}
                            </div>
                        ) : (
                            filteredAssets.map((item) => (
                                <Link
                                    key={item.id}
                                    to={`/public/aset/assets/${item.id}?room_id=${room.id}`}
                                    state={{ roomId: room.id, roomName: room.name }}
                                    className="p-3.5 flex items-center justify-between gap-3 hover:bg-neutral-50 dark:hover:bg-neutral-800/60 transition-colors"
                                >
                                    <div className="min-w-0 space-y-1">
                                        <div className="flex items-center gap-2">
                                            <StatusIcon status={item.status} />
                                            <span className="font-mono text-[11px] font-bold text-neutral-500 truncate">
                                                {item.code}
                                            </span>
                                        </div>
                                        <div className="text-xs font-bold text-neutral-900 dark:text-white truncate">
                                            {item.name}
                                        </div>
                                        <div className="text-[11px] text-neutral-500 flex flex-wrap items-center gap-x-3 gap-y-0.5">
                                            <span>Kategori: {item.category?.name || '-'}</span>
                                            <span>Kondisi: {item.condition || '-'}</span>
                                            {item.assigned_to && <span>PIC: {item.assigned_to}</span>}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1 text-xs font-semibold text-neutral-500 shrink-0">
                                        <span className="hidden sm:inline">Detail</span>
                                        <ChevronRight className="size-4" />
                                    </div>
                                </Link>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PublicRoomScanPage;
