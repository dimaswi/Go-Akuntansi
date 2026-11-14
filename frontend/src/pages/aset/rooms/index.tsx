import React, { useEffect, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { StatusIcon } from '@/components/status-icon';
import api from '@/api/client';
import { assetApi, AssetRoom } from '@/api/asset';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { Can } from '@/components/can';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
    DoorOpen,
    Plus,
    Search,
    Eye,
    Edit3,
    Trash2,
    RefreshCw,
    RotateCcw,
} from 'lucide-react';

export const AssetRoomsIndex: React.FC = () => {
    const navigate = useNavigate();
    const [rooms, setRooms] = useState<AssetRoom[]>([]);
    const [departments, setDepartments] = useState<any[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [search, setSearch] = useState<string>('');
    const [departmentFilter, setDepartmentFilter] = useState<string>('');

    const [deleteId, setDeleteId] = useState<number | null>(null);
    const [isDeleting, setIsDeleting] = useState<boolean>(false);

    const fetchRooms = async () => {
        try {
            setLoading(true);
            const params: any = {};
            if (search) params.search = search;
            if (departmentFilter) params.department_id = departmentFilter;

            const [roomRes, deptRes] = await Promise.all([
                assetApi.getRooms(params),
                departments.length === 0 ? api.get('/departments') : Promise.resolve(null),
            ]);

            if (roomRes.data?.success) {
                setRooms(roomRes.data.data || []);
            }
            if (deptRes) {
                const dData = deptRes.data?.data || deptRes.data || [];
                if (Array.isArray(dData)) setDepartments(dData);
            }
        } catch (err) {
            toast.error('Gagal memuat daftar ruangan aset');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRooms();
    }, [departmentFilter]);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        fetchRooms();
    };

    const handleDelete = async () => {
        if (!deleteId) return;
        try {
            setIsDeleting(true);
            await assetApi.deleteRoom(deleteId);
            toast.success('Ruangan berhasil dihapus');
            setDeleteId(null);
            fetchRooms();
        } catch (err: any) {
            toast.error(err?.response?.data?.message || 'Gagal menghapus ruangan');
        } finally {
            setIsDeleting(false);
        }
    };

    const departmentOptions = [
        { value: '', label: 'Semua Unit / Departemen' },
        ...departments.map((d) => ({
            value: String(d.id),
            label: `${d.code ? d.code + ' - ' : ''}${d.name}`,
        })),
    ];

    const breadcrumbs = [
        { title: 'Pengaturan', href: '/users' },
        { title: 'Master Ruangan' },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <div className="w-full max-w-full space-y-4">
                <div className="w-full border border-neutral-200 dark:border-neutral-800 rounded-none bg-white dark:bg-neutral-950 overflow-hidden shadow-none">
                    {/* Header Bar */}
                    <div className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950">
                        <div className="flex items-center gap-2.5">
                            <div className="size-8 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 flex items-center justify-center font-bold text-sm shrink-0">
                                <DoorOpen className="size-4" />
                            </div>
                            <div>
                                <h1 className="text-sm font-bold uppercase tracking-tight text-neutral-900 dark:text-white">
                                    Master Ruangan / Lokasi Aset
                                </h1>
                                <p className="text-xs text-neutral-500 font-mono mt-0.5">
                                    Pengelolaan daftar ruangan, gedung, lantai, dan unit penempatan aset tetap
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={fetchRooms}
                                className="h-8 rounded-none border border-neutral-200 dark:border-neutral-800 text-xs px-2.5 shadow-none"
                                title="Segarkan Data"
                            >
                                <RefreshCw className={`size-3.5 ${loading ? 'animate-spin' : ''}`} />
                            </Button>

                            <Can permission={['aset.rooms.create', 'aset.assets.create']}>
                                <Button
                                    size="sm"
                                    onClick={() => navigate('/rooms/create')}
                                    className="bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 hover:bg-neutral-800 rounded-none h-8 px-3 text-xs font-semibold gap-1.5 shadow-none"
                                >
                                    <Plus className="size-3.5" />
                                    <span>Tambah Ruangan</span>
                                </Button>
                            </Can>
                        </div>
                    </div>

                    {/* Filter Bar */}
                    <form
                        onSubmit={handleSearch}
                        className="p-3 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50/40 dark:bg-neutral-900/20 flex flex-wrap items-center gap-2"
                    >
                        <div className="relative flex-1 min-w-[220px]">
                            <Search className="size-3.5 text-neutral-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari kode, nama ruangan, gedung, atau lantai..."
                                className="h-8 pl-8 text-xs rounded-none border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 shadow-none"
                            />
                        </div>

                        <div className="w-60">
                            <SearchableSelect
                                value={departmentFilter}
                                onValueChange={(val) => setDepartmentFilter(val || '')}
                                options={departmentOptions}
                                placeholder="Semua Unit / Departemen"
                                className="h-8 text-xs rounded-none"
                            />
                        </div>

                        <Button
                            type="submit"
                            size="sm"
                            variant="outline"
                            className="h-8 px-3 rounded-none border-neutral-200 dark:border-neutral-800 text-xs font-semibold shadow-none"
                        >
                            Cari
                        </Button>

                        {(search || departmentFilter) && (
                            <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                    setSearch('');
                                    setDepartmentFilter('');
                                }}
                                className="h-8 px-2.5 rounded-none text-xs text-neutral-500 hover:text-neutral-900 gap-1"
                            >
                                <RotateCcw className="size-3" />
                                <span>Reset</span>
                            </Button>
                        )}
                    </form>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                            <thead>
                                <tr className="border-b border-neutral-200 dark:border-neutral-800 bg-neutral-100/75 dark:bg-neutral-900/75 text-[11px] font-bold text-neutral-700 dark:text-neutral-300 uppercase tracking-wider">
                                    <th className="py-2.5 px-3">Kode</th>
                                    <th className="py-2.5 px-3">Nama Ruangan</th>
                                    <th className="py-2.5 px-3">Gedung / Lantai</th>
                                    <th className="py-2.5 px-3">Unit / Departemen</th>
                                    <th className="py-2.5 px-3 text-center">Jml Aset</th>
                                    <th className="py-2.5 px-3 text-center">Status</th>
                                    <th className="py-2.5 px-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-900">
                                {loading ? (
                                    <tr>
                                        <td colSpan={7} className="py-10 text-center text-neutral-500 font-mono">
                                            <RefreshCw className="size-4 animate-spin mx-auto mb-2" />
                                            Memuat daftar ruangan...
                                        </td>
                                    </tr>
                                ) : rooms.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="py-10 text-center text-neutral-400 italic font-mono">
                                            Belum ada data master ruangan.
                                        </td>
                                    </tr>
                                ) : (
                                    rooms.map((room) => (
                                        <tr
                                            key={room.id}
                                            className="hover:bg-neutral-50/70 dark:hover:bg-neutral-900/50 transition-colors"
                                        >
                                            <td className="py-2.5 px-3 font-mono font-bold text-neutral-900 dark:text-white whitespace-nowrap">
                                                {room.code}
                                            </td>
                                            <td className="py-2.5 px-3">
                                                <div className="font-semibold text-neutral-900 dark:text-white">
                                                    {room.name}
                                                </div>
                                                {room.description && (
                                                    <div className="text-[11px] text-neutral-500 line-clamp-1">
                                                        {room.description}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="py-2.5 px-3 text-neutral-700 dark:text-neutral-300 font-mono">
                                                {[room.building, room.floor].filter(Boolean).join(' • ') || '-'}
                                            </td>
                                            <td className="py-2.5 px-3 text-neutral-700 dark:text-neutral-300">
                                                {room.department?.name || '-'}
                                            </td>
                                            <td className="py-2.5 px-3 text-center font-mono font-bold">
                                                {room.assets_count || 0}
                                            </td>
                                            <td className="py-2.5 px-3 text-center">
                                                <StatusIcon status={room.is_active} label={room.is_active ? 'Aktif' : 'Nonaktif'} />
                                            </td>
                                            <td className="py-2.5 px-3 text-right">
                                                <div className="inline-flex items-center gap-1">
                                                    <Can permission={['aset.rooms.view', 'aset.assets.view']}>
                                                        <Button
                                                            variant="outline"
                                                            size="icon"
                                                            onClick={() => navigate(`/rooms/${room.id}`)}
                                                            className="size-7 rounded-none border border-neutral-200 dark:border-neutral-800 p-0 shadow-none"
                                                            title="Lihat Detail"
                                                        >
                                                            <Eye className="size-3.5" />
                                                        </Button>
                                                    </Can>
                                                    <Can permission={['aset.rooms.edit', 'aset.assets.edit']}>
                                                        <Button
                                                            variant="outline"
                                                            size="icon"
                                                            onClick={() => navigate(`/rooms/${room.id}/edit`)}
                                                            className="size-7 rounded-none border border-neutral-200 dark:border-neutral-800 p-0 shadow-none"
                                                            title="Edit Ruangan"
                                                        >
                                                            <Edit3 className="size-3.5" />
                                                        </Button>
                                                    </Can>
                                                    <Can permission={['aset.rooms.delete', 'aset.assets.delete']}>
                                                        <Button
                                                            variant="outline"
                                                            size="icon"
                                                            onClick={() => setDeleteId(room.id)}
                                                            className="size-7 rounded-none border border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700 p-0 shadow-none"
                                                            title="Hapus Ruangan"
                                                        >
                                                            <Trash2 className="size-3.5" />
                                                        </Button>
                                                    </Can>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <ConfirmDialog
                open={deleteId !== null}
                onOpenChange={(open) => !open && setDeleteId(null)}
                title="Hapus Master Ruangan?"
                description="Data ruangan yang dihapus tidak dapat dikembalikan."
                confirmText={isDeleting ? 'Menghapus...' : 'Hapus'}
                variant="destructive"
                onConfirm={handleDelete}
                loading={isDeleting}
            />
        </AppLayout>
    );
};

export default AssetRoomsIndex;

