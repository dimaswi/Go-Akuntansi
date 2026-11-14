import React, { useEffect, useMemo, useState } from 'react';
import api from '@/api/client';
import { assetApi, AssetRoom } from '@/api/asset';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SearchableSelect } from '@/components/ui/searchable-select';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { DoorOpen, Plus } from 'lucide-react';
import { toast } from 'sonner';

interface RoomSelectProps {
    value: string;
    onChange: (value: string, room?: AssetRoom) => void;
    rooms?: AssetRoom[];
    onRoomCreated?: (room: AssetRoom) => void;
    placeholder?: string;
    disabled?: boolean;
    defaultDepartmentId?: string | number | null;
}

export const RoomSelect: React.FC<RoomSelectProps> = ({
    value,
    onChange,
    rooms: externalRooms,
    onRoomCreated,
    placeholder = 'Pilih ruangan dari Master Ruangan...',
    disabled = false,
    defaultDepartmentId,
}) => {
    const [internalRooms, setInternalRooms] = useState<AssetRoom[]>([]);
    const [departments, setDepartments] = useState<any[]>([]);
    const [modalOpen, setModalOpen] = useState(false);
    const [saving, setSaving] = useState(false);
    const [quickForm, setQuickForm] = useState({
        name: '',
        building: '',
        floor: '',
        department_id: '',
        description: '',
    });

    useEffect(() => {
        if (externalRooms) {
            setInternalRooms(externalRooms);
            return;
        }
        assetApi
            .getRooms()
            .then((res) => {
                if (res.data?.success) {
                    setInternalRooms((res.data.data || []).filter((r: AssetRoom) => r.is_active));
                }
            })
            .catch(() => {});
    }, [externalRooms]);

    useEffect(() => {
        if (!modalOpen) return;
        setQuickForm((prev) => ({
            ...prev,
            department_id: prev.department_id || (defaultDepartmentId ? String(defaultDepartmentId) : ''),
        }));
        if (departments.length === 0) {
            api.get('/departments')
                .then((res) => {
                    const dData = res.data?.data || res.data || [];
                    if (Array.isArray(dData)) setDepartments(dData);
                })
                .catch(() => {});
        }
    }, [modalOpen, defaultDepartmentId, departments.length]);

    const activeRooms = useMemo(
        () => internalRooms.filter((r) => r.is_active !== false),
        [internalRooms]
    );

    const options = useMemo(() => {
        const list = [
            { value: '', label: '-- Pilih Ruangan --' },
            ...activeRooms.map((r) => ({
                value: r.name,
                label: `${r.code} - ${r.name}${r.building ? ` (${r.building}${r.floor ? `, ${r.floor}` : ''})` : ''}`,
            })),
        ];

        if (value && !activeRooms.some((r) => r.name === value)) {
            list.push({ value, label: value });
        }
        return list;
    }, [activeRooms, value]);

    const handleCreateRoom = async () => {
        if (!quickForm.name.trim()) {
            toast.error('Nama ruangan wajib diisi');
            return;
        }

        try {
            setSaving(true);
            const res = await assetApi.createRoom({
                name: quickForm.name.trim(),
                building: quickForm.building.trim(),
                floor: quickForm.floor.trim(),
                department_id: quickForm.department_id ? Number(quickForm.department_id) : null,
                description: quickForm.description.trim(),
                is_active: true,
            });

            const created: AssetRoom | undefined = res.data?.data;
            if (created) {
                setInternalRooms((prev) => [...prev, created]);
                onRoomCreated?.(created);
                onChange(created.name, created);
                toast.success(`Ruangan "${created.name}" (${created.code}) berhasil ditambahkan`);
            } else {
                toast.success('Master ruangan berhasil ditambahkan');
            }

            setQuickForm({
                name: '',
                building: '',
                floor: '',
                department_id: '',
                description: '',
            });
            setModalOpen(false);
        } catch (err: any) {
            toast.error(err?.response?.data?.message || 'Gagal menambahkan master ruangan');
        } finally {
            setSaving(false);
        }
    };

    return (
        <>
            <div className="flex items-stretch">
                <div className="flex-1 min-w-0">
                    <SearchableSelect
                        options={options}
                        value={value}
                        onChange={(val) => {
                            const matched = activeRooms.find((r) => r.name === val);
                            onChange(val, matched);
                        }}
                        placeholder={placeholder}
                        disabled={disabled}
                    />
                </div>
                <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    disabled={disabled}
                    onClick={() => setModalOpen(true)}
                    title="Tambah Master Ruangan Baru"
                    className="h-8 w-8 shrink-0 rounded-none border-l-0 border-neutral-200 dark:border-neutral-800 bg-neutral-50 hover:bg-neutral-100 dark:bg-neutral-900 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-200"
                >
                    <Plus className="size-3.5" />
                </Button>
            </div>

            <Dialog open={modalOpen} onOpenChange={setModalOpen}>
                <DialogContent className="sm:max-w-md rounded-none border-neutral-200 dark:border-neutral-800 p-5">
                    <DialogHeader>
                        <DialogTitle className="text-sm font-bold uppercase tracking-wider flex items-center gap-2">
                            <DoorOpen className="size-4" />
                            <span>Tambah Master Ruangan</span>
                        </DialogTitle>
                        <DialogDescription className="text-xs font-mono">
                            Kode ruangan akan dibuat otomatis oleh sistem (RM-0001, dst.) dan langsung terpilih setelah disimpan.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-3 text-xs py-1">
                        <div>
                            <label className="block text-neutral-700 dark:text-neutral-300 font-bold mb-1">
                                Nama Ruangan <span className="text-rose-500">*</span>
                            </label>
                            <Input
                                value={quickForm.name}
                                onChange={(e) => setQuickForm({ ...quickForm, name: e.target.value })}
                                placeholder="Contoh: RUANG PENDAFTARAN / POLI UMUM"
                                className="h-8 text-xs rounded-none"
                                autoFocus
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-neutral-700 dark:text-neutral-300 font-bold mb-1">
                                    Gedung / Area
                                </label>
                                <Input
                                    value={quickForm.building}
                                    onChange={(e) => setQuickForm({ ...quickForm, building: e.target.value })}
                                    placeholder="Contoh: Gedung Utama"
                                    className="h-8 text-xs rounded-none"
                                />
                            </div>
                            <div>
                                <label className="block text-neutral-700 dark:text-neutral-300 font-bold mb-1">
                                    Lantai
                                </label>
                                <Input
                                    value={quickForm.floor}
                                    onChange={(e) => setQuickForm({ ...quickForm, floor: e.target.value })}
                                    placeholder="Contoh: Lantai 1"
                                    className="h-8 text-xs rounded-none"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-neutral-700 dark:text-neutral-300 font-bold mb-1">
                                Unit / Departemen Terkait
                            </label>
                            <select
                                value={quickForm.department_id}
                                onChange={(e) => setQuickForm({ ...quickForm, department_id: e.target.value })}
                                className="h-8 w-full text-xs rounded-none border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-2.5 font-mono focus:outline-none focus:ring-1 focus:ring-neutral-400"
                            >
                                <option value="">-- Pilih Departemen (Opsional) --</option>
                                {departments.map((d) => (
                                    <option key={d.id} value={String(d.id)}>
                                        {d.code ? `${d.code} - ` : ''}
                                        {d.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-neutral-700 dark:text-neutral-300 font-bold mb-1">
                                Keterangan
                            </label>
                            <Input
                                value={quickForm.description}
                                onChange={(e) => setQuickForm({ ...quickForm, description: e.target.value })}
                                placeholder="Catatan tambahan lokasi..."
                                className="h-8 text-xs rounded-none"
                            />
                        </div>
                    </div>

                    <DialogFooter className="gap-2 sm:gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setModalOpen(false)}
                            className="h-8 text-xs rounded-none"
                            disabled={saving}
                        >
                            Batal
                        </Button>
                        <Button
                            type="button"
                            onClick={handleCreateRoom}
                            disabled={saving}
                            className="h-8 text-xs rounded-none bg-neutral-900 text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-900"
                        >
                            {saving ? 'Menyimpan...' : 'Simpan & Pilih'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
};
