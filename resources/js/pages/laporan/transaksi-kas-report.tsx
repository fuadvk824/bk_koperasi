import { Head } from '@inertiajs/react';
import { useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CalendarDays, FileSpreadsheet, RefreshCw } from 'lucide-react';
import type { BreadcrumbItem } from '@/types';
import { useRoute } from '@/lib/route';
import { Label } from '@/components/ui/label';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { CalendarIcon } from 'lucide-react';

import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

export default function TransaksiKasReport() {
    const route = useRoute();

    const [filters, setFilters] = useState({
        jenis: 'all',
        kategori: 'all',
        start_date: undefined as Date | undefined,
        end_date: undefined as Date | undefined,
    });
    const [isRefreshing, setIsRefreshing] = useState(false);

    const handleResetFilters = () => {
        setIsRefreshing(true);

        setFilters({
            jenis: 'all',
            kategori: 'all',
            start_date: undefined,
            end_date: undefined,
        });

        setTimeout(() => {
            setIsRefreshing(false);
        }, 500);
    };

    const handleExport = () => {
        const params = {
            jenis: filters.jenis !== 'all' ? filters.jenis : undefined,
            kategori: filters.kategori !== 'all' ? filters.kategori : undefined,
            start_date: filters.start_date ? format(filters.start_date, 'yyyy-MM-dd') : undefined,
            end_date: filters.end_date ? format(filters.end_date, 'yyyy-MM-dd') : undefined,
        };

        window.open(route('laporan.transaksi-kas.export', params), '_blank');
    };

    return (
        <AppLayout
            breadcrumbs={
                [
                    {
                        title: 'Laporan',
                        href: '#',
                    },
                    {
                        title: 'Rekap Transaksi Kas',
                        href: route('laporan.transaksi-kas.report'),
                    },
                ] as BreadcrumbItem[]
            }
        >
            <Head title="Rekap Transaksi Kas" />

            <div className="flex flex-col gap-6 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold">Rekap Transaksi Kas</h1>
                        <p className="text-xs text-muted-foreground">
                            Export seluruh data transaksi kas berdasarkan filter.
                        </p>
                    </div>

                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            onClick={handleResetFilters}
                            className="cursor-pointer"
                            disabled={isRefreshing}
                        >
                            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                            <span className="hidden sm:inline">Reset</span>
                        </Button>

                        <Button onClick={handleExport} className="cursor-pointer">
                            <FileSpreadsheet className="mr-2 h-4 w-4" />
                            <span>Export Excel</span>
                        </Button>
                    </div>
                </div>

                <div className="rounded-xl border bg-card p-4">
                    <div className="mb-4 flex items-center gap-2">
                        <CalendarDays className="h-5 w-5" />
                        <h2 className="font-semibold">Filter Laporan</h2>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                        <div className="space-y-2">
                            <Label className="text-xs font-medium">Jenis Transaksi</Label>
                            <Select
                                value={filters.jenis}
                                onValueChange={(value) => setFilters({ ...filters, jenis: value })}
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Semua jenis" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Semua Jenis</SelectItem>
                                    <SelectItem value="masuk">Masuk</SelectItem>
                                    <SelectItem value="keluar">Keluar</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label className="text-xs font-medium">Kategori</Label>
                            <Select
                                value={filters.kategori}
                                onValueChange={(value) => setFilters({ ...filters, kategori: value })}
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Semua kategori" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Semua Kategori</SelectItem>
                                    <SelectItem value="simpanan">Simpanan</SelectItem>
                                    <SelectItem value="pinjaman">Pinjaman</SelectItem>
                                    <SelectItem value="angsuran">Angsuran</SelectItem>
                                    <SelectItem value="mutasi">Mutasi</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label className="text-xs font-medium">Tanggal Mulai</Label>

                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant="outline"
                                        className={cn(
                                            'w-full justify-start text-left font-normal',
                                            !filters.start_date && 'text-muted-foreground',
                                        )}
                                    >
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {filters.start_date
                                            ? format(filters.start_date, 'dd MMMM yyyy', {
                                                  locale: id,
                                              })
                                            : 'Pilih tanggal mulai'}
                                    </Button>
                                </PopoverTrigger>

                                <PopoverContent className="w-auto p-0" align="start">
                                    <Calendar
                                        mode="single"
                                        selected={filters.start_date}
                                        onSelect={(date) => setFilters({ ...filters, start_date: date })}
                                        locale={id}
                                        initialFocus
                                    />
                                </PopoverContent>
                            </Popover>
                        </div>

                        <div className="space-y-2">
                            <Label className="text-xs font-medium">Tanggal Akhir</Label>

                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant="outline"
                                        className={cn(
                                            'w-full justify-start text-left font-normal',
                                            !filters.end_date && 'text-muted-foreground',
                                        )}
                                    >
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {filters.end_date
                                            ? format(filters.end_date, 'dd MMMM yyyy', {
                                                  locale: id,
                                              })
                                            : 'Pilih tanggal akhir'}
                                    </Button>
                                </PopoverTrigger>

                                <PopoverContent className="w-auto p-0" align="start">
                                    <Calendar
                                        mode="single"
                                        selected={filters.end_date}
                                        onSelect={(date) => setFilters({ ...filters, end_date: date })}
                                        locale={id}
                                        disabled={(date) => (filters.start_date ? date < filters.start_date : false)}
                                        initialFocus
                                    />
                                </PopoverContent>
                            </Popover>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
