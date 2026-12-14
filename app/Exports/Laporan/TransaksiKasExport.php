<?php

namespace App\Exports\Laporan;

use Maatwebsite\Excel\Concerns\FromCollection;

use App\Models\TransaksiKas;
use Illuminate\Http\Request;
use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\WithEvents;
use Maatwebsite\Excel\Events\AfterSheet;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Style\Fill;

class TransaksiKasExport implements FromArray, WithEvents
{
    protected array $rows = [];
    protected Request $request;

    public function __construct(Request $request)
    {
        $this->request = $request;
        $this->buildRows();
    }

    protected function buildRows(): void
    {
        $startDateFilter = $this->request->start_date ?? '2024-01-01';
        $endDateFilter = $this->request->end_date ?? now()->toDateString();

        $query = TransaksiKas::query()
            ->with([
                'user:id,name,office_id',
                'admin:id,name',
                'user.office:id,name',
            ])
            ->when($this->request->search, function ($q) {
                $search = $this->request->search;

                $q->where(function ($sub) use ($search) {
                    $sub->whereHas('user', function ($u) use ($search) {
                        $u->where('name', 'like', "%{$search}%");
                    })->orWhere('ref_id', $search);
                });
            })
            ->when($this->request->statusUser, function ($q) {
                $q->whereHas('user', function ($u) {
                    $u->where('status', $this->request->statusUser);
                });
            })
            ->when($this->request->office_id, function ($q) {
                $q->whereHas('user', function ($u) {
                    $u->where('office_id', $this->request->office_id);
                });
            })
            ->when($this->request->jenis, function ($q) {
                $q->where('jenis', $this->request->jenis);
            })
            ->when($this->request->kategori, function ($q) {
                $q->where('kategori', $this->request->kategori);
            })
            ->whereDate('tanggal', '>=', $startDateFilter)
            ->whereDate('tanggal', '<=', $endDateFilter)
            ->orderBy('tanggal', 'asc');

        $transactions = $query->get();

        $kasMasuk = $transactions
            ->where('jenis', 'masuk')
            ->sum('jumlah');

        $kasKeluar = $transactions
            ->where('jenis', 'keluar')
            ->sum('jumlah');

        $saldoKas = $kasMasuk - $kasKeluar;

        $rows = [];

        $rows[] = ['REKAP LAPORAN TRANSAKSI KAS'];

        $startDate = $this->request->start_date
            ? date('d-m-Y', strtotime($this->request->start_date))
            : '01-01-2024';

        $endDate = $this->request->end_date
            ? date('d-m-Y', strtotime($this->request->end_date))
            : now()->format('d-m-Y');

        $rows[] = ["Periode: {$startDate} s/d {$endDate}"];
        $rows[] = [''];

        $rows[] = ['Total Kas Masuk', '', $kasMasuk];
        $rows[] = ['Total Kas Keluar', '', $kasKeluar];
        $rows[] = ['Saldo Kas', '', $saldoKas];

        $rows[] = [''];

        $rows[] = [
            'No',
            'Admin',
            'Nama Anggota',
            'Kantor',
            'Jenis',
            'Kategori',
            'RefCode',
            'Keterangan',
            'Jumlah',
            'Tanggal',
            'Status',
        ];

        foreach ($transactions as $index => $transaction) {
            $rows[] = [
                $index + 1,
                $transaction->admin?->name ?? '-',
                $transaction->user?->name ?? '-',
                $transaction->user?->office?->name ?? '-',
                strtoupper($transaction->jenis),
                strtoupper($transaction->kategori),
                $transaction->ref_id
                    ? '#' . $transaction->ref_id
                    : '-',
                $transaction->keterangan ?? '-',
                (float) $transaction->jumlah,
                $transaction->tanggal,
                strtoupper($transaction->status),
            ];
        }

        $this->rows = $rows;
    }

    public function array(): array
    {
        return $this->rows;
    }

    public function registerEvents(): array
    {
        return [
            AfterSheet::class => function (AfterSheet $event) {
                $sheet = $event->sheet->getDelegate();

                foreach (
                    [
                        'A' => 8,
                        'B' => 22,
                        'C' => 28,
                        'D' => 22,
                        'E' => 14,
                        'F' => 16,
                        'G' => 16,
                        'H' => 35,
                        'I' => 20,
                        'J' => 22,
                        'K' => 16,
                    ] as $column => $width
                ) {
                    $sheet->getColumnDimension($column)
                        ->setWidth($width);
                }

                $sheet->mergeCells('A1:K1');
                $sheet->mergeCells('A2:K2');

                $sheet->getStyle('A1:K1')
                    ->getFont()->setBold(true)->setSize(14);

                $sheet->getStyle('A1:K2')
                    ->getAlignment()
                    ->setHorizontal(Alignment::HORIZONTAL_CENTER);

                $sheet->getStyle('A4:C6')
                    ->getFont()->setBold(true);

                $sheet->getStyle('A8:K8')
                    ->applyFromArray([
                        'font' => [
                            'bold' => true,
                            'color' => ['rgb' => 'FFFFFF'],
                        ],
                        'fill' => [
                            'fillType' => Fill::FILL_SOLID,
                            'startColor' => ['rgb' => '16A34A'],
                        ],
                        'alignment' => [
                            'horizontal' => Alignment::HORIZONTAL_CENTER,
                            'vertical' => Alignment::VERTICAL_CENTER,
                        ],
                    ]);

                $highestRow = $sheet->getHighestRow();

                if ($highestRow >= 8) {
                    $sheet->getStyle("A8:K{$highestRow}")
                        ->applyFromArray([
                            'borders' => [
                                'allBorders' => [
                                    'borderStyle' => Border::BORDER_THIN,
                                    'color' => ['rgb' => 'D1D5DB'],
                                ],
                            ],
                        ]);

                    $sheet->getStyle("I9:I{$highestRow}")
                        ->getNumberFormat()
                        ->setFormatCode('#,##0.00');

                    $sheet->getStyle("A8:K{$highestRow}")
                        ->getAlignment()
                        ->setVertical(Alignment::VERTICAL_CENTER);
                }

                $sheet->freezePane('A9');
                $sheet->setAutoFilter('A8:K8');
            },
        ];
    }
}
