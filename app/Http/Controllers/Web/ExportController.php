<?php

namespace App\Http\Controllers\Web;

use App\Exports\Laporan\TransaksiKasExport;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Maatwebsite\Excel\Facades\Excel;

class ExportController extends Controller
{
    public function transaksiKasReport()
    {
        return Inertia::render('laporan/transaksi-kas-report');
    }
    
    public function transaksiKasExport(Request $request)
    {
        $date = now()->format('d-m-Y');

        return Excel::download(
            new TransaksiKasExport($request),
            "Laporan Transaksi Kas {$date}.xlsx"
        );
    }
}
