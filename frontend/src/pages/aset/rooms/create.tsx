import React, { useEffect, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import api from '@/api/client';
import { assetApi } from '@/api/asset';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { Can } from '@/components/can';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { DoorOpen, ArrowLeft, Save } from 'lucide-react';

export const AssetRoomCreate: React.FC = () => {
    const navigate = useNavigate();
    const [departments, setDepartments] = useState<any[]>([]);
    const [submitting, setSubmitting] = useState<boolean>(false);

    const [form, setForm] = useState({
        name: '',
        building: '',
        floor: '',
        department_id: '',
        description: '',
        is_active: true,
    });

    useEffect(() => {
        api.get('/departments')
            .then((res) => {
                const dData = res.data?.data || res.data || [];
                if (Array.isArray(dData)) setDepartments(dData);
            })
            .catch(() => { });
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.name.trim()) {
            toast.error('Nama ruangan wajib diisi');
            return;
        }

        try {
            setSubmitting(true);
            await assetApi.createRoom({
                name: form.name.trim(),
                building: form.building.trim(),
                floor: form.floor.trim(),
                department_id: form.department_id ? Number(form.department_id) : null,
                description: form.description.trim(),
                is_active: form.is_active,
            });
            toast.success('Master ruangan berhasil ditambahkan');
            navigate('/rooms');
        } catch (err: any) {
            toast.error(err?.response?.data?.message || 'Gagal menyimpan master ruangan');
        } finally {
            setSubmitting(false);
        }
    };

    const departmentOptions = [
        { value: '', label: '-- Pilih Unit / Departemen --' },
        ...departments.map((d) => ({
            value: String(d.id),
            label: `${d.code ? d.code + ' - ' : ''}${d.name}`,
        })),
    ];

    const breadcrumbs = [
        { title: 'Pengaturan', href: '/users' },
        { title: 'Master Ruangan', href: '/rooms' },
        { title: 'Tambah Ruangan' },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <div className="w-full max-w-full space-y-4">
                <form
                    onSubmit={handleSubmit}
                    className="w-full border border-neutral-200 dark:border-neutral-800 rounded-none bg-white dark:bg-neutral-950 overflow-hidden shadow-none"
                >
                    {/* Header Bar */}
                    <div className="px-4 py-3 flex items-center justify-between gap-3 border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950">
                        <div className="flex items-center gap-2.5">
                            <Link to="/rooms">
                                <Button
                                    type="button"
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
                                <h1 className="text-sm font-bold uppercase tracking-tight text-neutral-900 dark:text-white">
                                    Tambah Master Ruangan
                                </h1>
                                <p className="text-xs text-neutral-500 font-mono mt-0.5">
                                    Registrasi ruangan / lokasi fisik baru untuk penempatan aset tetap
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Body */}
                    <div className="p-4 space-y-4 text-xs">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="md:col-span-2">
                                <label className="block text-neutral-700 dark:text-neutral-300 font-bold mb-1">
                                    Nama Ruangan <span className="text-rose-500">*</span>
                                </label>
                                <Input
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                    placeholder="Contoh: RUANG PENDAFTARAN / IGD"
                                    className="h-8 text-xs rounded-none"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-neutral-700 dark:text-neutral-300 font-bold mb-1">
                                    Gedung / Area
                                </label>
                                <Input
                                    value={form.building}
                                    onChange={(e) => setForm({ ...form, building: e.target.value })}
                                    placeholder="Contoh: Gedung Utama"
                                    className="h-8 text-xs rounded-none"
                                />
                            </div>

                            <div>
                                <label className="block text-neutral-700 dark:text-neutral-300 font-bold mb-1">
                                    Lantai
                                </label>
                                <Input
                                    value={form.floor}
                                    onChange={(e) => setForm({ ...form, floor: e.target.value })}
                                    placeholder="Contoh: Lantai 1"
                                    className="h-8 text-xs rounded-none"
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-neutral-700 dark:text-neutral-300 font-bold mb-1">
                                    Unit / Departemen Terkait
                                </label>
                                <SearchableSelect
                                    value={form.department_id}
                                    onValueChange={(val) => setForm({ ...form, department_id: val || '' })}
                                    options={departmentOptions}
                                    placeholder="Pilih unit / departemen..."
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-neutral-700 dark:text-neutral-300 font-bold mb-1">
                                    Keterangan / Catatan Lokasi
                                </label>
                                <textarea
                                    value={form.description}
                                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                                    rows={3}
                                    placeholder="Informasi tambahan mengenai ruangan..."
                                    className="w-full rounded-none border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-2 text-xs focus:outline-none focus:ring-1 focus:ring-neutral-900"
                                />
                            </div>

                            <div className="md:col-span-2 flex items-center gap-2">
                                <input
                                    id="is_active"
                                    type="checkbox"
                                    checked={form.is_active}
                                    onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                                    className="size-4 rounded-none border-neutral-300"
                                />
                                <label htmlFor="is_active" className="font-semibold text-neutral-700 dark:text-neutral-300">
                                    Ruangan Aktif (dapat dipilih saat pencatatan / mutasi aset)
                                </label>
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="p-4 border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/30 flex items-center justify-end gap-2">
                        <Link to="/rooms">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="rounded-none h-8 text-xs border border-neutral-200 dark:border-neutral-800"
                            >
                                Batal
                            </Button>
                        </Link>
                        <Can permission={['aset.rooms.create', 'aset.assets.create']}>
                            <Button
                                type="submit"
                                size="sm"
                                disabled={submitting}
                                className="bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 hover:bg-neutral-800 rounded-none h-8 px-4 text-xs font-semibold gap-1.5 shadow-none"
                            >
                                <Save className="size-3.5" />
                                <span>{submitting ? 'Menyimpan...' : 'Simpan Ruangan'}</span>
                            </Button>
                        </Can>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
};

export default AssetRoomCreate;

