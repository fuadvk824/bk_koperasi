import { Head, useForm } from '@inertiajs/react';
import { useRoute } from '@/lib/route';
import AppLayout from '@/layouts/app-layout';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

import { Upload, Eye, Clock, RefreshCw, FileText } from 'lucide-react';

import { FormEvent, useState } from 'react';

interface Letter {
    id: number;
    version: number;
    judul: string;
    original_name: string;
    file_size: number;
    file_url: string;
    active: boolean;
    uploaded_by: string | null;
    created_at: string;
}

interface Props {
    letterAktif: {
        id: number;
        version: number;
        judul: string;
        original_name: string;
        file_url: string;
        created_at: string;
    } | null;
    riwayat: Letter[];
}

export default function Index({ letterAktif, riwayat }: Props) {
    const route = useRoute();

    const [selectedPdf, setSelectedPdf] = useState<string | null>(null);

    const { data, setData, post, processing, errors, reset } = useForm<{
        judul: string;
        file: File | null;
    }>({
        judul: 'Surat Ketentuan',
        file: null,
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();

        post(route('letter.store'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setSelectedPdf(null);
            },
        });
    };

    const formatDate = (date: string) => {
        return new Date(date).toLocaleString('id-ID', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const formatFileSize = (size: number) => {
        return (size / (1024 * 1024)).toFixed(2) + ' MB';
    };

    const previewUrl = selectedPdf ?? letterAktif?.file_url;

    return (
        <AppLayout breadcrumbs={[{ title: 'Surat Ketentuan', href: route('letter.index') }]}>
            <Head title="Surat Ketentuan" />

            <div className="space-y-5 p-5">
                <div>
                    <h1 className="text-xl font-semibold">Surat Ketentuan</h1>
                    <p className="text-sm text-muted-foreground">
                        Kelola dokumen surat ketentuan dan riwayat perubahan versi.
                    </p>
                </div>

                <div className="rounded-lg border bg-white p-4 shadow-sm">
                    {letterAktif ? (
                        <>
                            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <p className="font-medium">{letterAktif.judul}</p>
                                    <p className="text-xs text-muted-foreground">{letterAktif.original_name}</p>
                                </div>

                                <div className="flex items-center gap-2">
                                    {letterAktif && (
                                        <Button variant="outline" size="sm" className="pointer-events-none">
                                            Versi {letterAktif.version} - Active
                                        </Button>
                                    )}

                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => window.open(letterAktif.file_url, '_blank')}
                                        disabled={!letterAktif}
                                        className='cursor-pointer'
                                    >
                                        <Eye className="mr-2 h-4 w-4" />
                                        Buka PDF
                                    </Button>
                                </div>
                            </div>

                            <iframe
                                src={previewUrl ?? ''}
                                title="Preview Dokumen"
                                className="h-162.5 w-full rounded-md border"
                            />
                        </>
                    ) : (
                        <div className="flex min-h-60 flex-col items-center justify-center rounded-md border border-dashed text-center">
                            <FileText className="mb-3 h-12 w-12 text-muted-foreground" />
                            <p className="font-medium">Belum ada dokumen</p>
                            <p className="text-sm text-muted-foreground">Silakan upload dokumen PDF pertama.</p>
                        </div>
                    )}
                </div>

                <div className="rounded-lg border bg-white p-4 shadow-sm">
                    <div className="mb-4 flex items-center gap-2">
                        <Upload className="h-5 w-5" />
                        <h2 className="font-semibold">{letterAktif ? 'Update Dokumen' : 'Upload Dokumen'}</h2>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <Label htmlFor="judul">Judul Dokumen</Label>

                            <Input
                                id="judul"
                                value={data.judul}
                                onChange={(e) => setData('judul', e.target.value)}
                                placeholder="Masukkan judul dokumen"
                                className="mt-2"
                            />

                            {errors.judul && <p className="mt-1 text-sm text-red-500">{errors.judul}</p>}
                        </div>

                        <div>
                            <Label htmlFor="file">File PDF</Label>

                            <Input
                                id="file"
                                type="file"
                                accept=".pdf,application/pdf"
                                className="mt-2 cursor-pointer"
                                onChange={(e) => setData('file', e.target.files?.[0] ?? null)}
                            />

                            <p className="mt-1 text-xs text-muted-foreground">Format PDF, maksimal 5 MB.</p>

                            {errors.file && <p className="mt-1 text-sm text-red-500">{errors.file}</p>}
                        </div>

                        {data.file && (
                            <div className="flex items-center gap-2 rounded-md bg-muted p-3">
                                <FileText className="h-5 w-5 text-red-500" />
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-medium">{data.file.name}</p>
                                    <p className="text-xs text-muted-foreground">{formatFileSize(data.file.size)}</p>
                                </div>
                            </div>
                        )}

                        <Button type="submit" disabled={processing}>
                            {processing ? (
                                <>
                                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                                    Mengupload...
                                </>
                            ) : (
                                <>
                                    <Upload className="mr-2 h-4 w-4" />
                                    {letterAktif ? 'Upload Versi Baru' : 'Upload Dokumen'}
                                </>
                            )}
                        </Button>
                    </form>
                </div>

                <div className="rounded-lg border bg-white p-4 shadow-sm">
                    <div className="mb-4 flex items-center gap-2">
                        <Clock className="h-5 w-5" />
                        <h2 className="font-semibold">Riwayat Versi Dokumen</h2>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b bg-muted/50 text-left">
                                    <th className="p-3">Versi</th>
                                    <th className="p-3">Judul</th>
                                    <th className="p-3">File</th>
                                    <th className="p-3">Ukuran</th>
                                    <th className="p-3">Diunggah Oleh</th>
                                    <th className="p-3">Tanggal</th>
                                    <th className="p-3">Status</th>
                                    <th className="p-3">Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {riwayat.length > 0 ? (
                                    riwayat.map((item) => (
                                        <tr key={item.id} className="border-b last:border-0">
                                            <td className="p-3 font-medium">v{item.version}</td>

                                            <td className="p-3">{item.judul}</td>

                                            <td className="max-w-48 truncate p-3">{item.original_name}</td>

                                            <td className="p-3 whitespace-nowrap">{formatFileSize(item.file_size)}</td>

                                            <td className="p-3">{item.uploaded_by ?? '-'}</td>

                                            <td className="p-3 whitespace-nowrap">{formatDate(item.created_at)}</td>

                                            <td className="p-3">
                                                {item.active ? (
                                                    <span className="rounded-full bg-green-100 px-2 py-1 text-xs text-green-700">
                                                        Active
                                                    </span>
                                                ) : (
                                                    <span className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600">
                                                        Archived
                                                    </span>
                                                )}
                                            </td>

                                            <td className="p-3">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => setSelectedPdf(item.file_url)}
                                                >
                                                    <Eye className="mr-1 h-4 w-4" />
                                                    Lihat
                                                </Button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={8} className="p-8 text-center text-muted-foreground">
                                            Belum ada riwayat dokumen.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
