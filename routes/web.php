<?php

use App\Http\Controllers\PengaturanKoperasiController;
use App\Http\Controllers\Web\AnggotaController;
use App\Http\Controllers\Web\AngsuranController;
use App\Http\Controllers\Web\BerandaController;
use App\Http\Controllers\Web\DevAktiflamaDatabaruController;
use App\Http\Controllers\Web\DevInactiveNodataController;
use App\Http\Controllers\Web\ExportController;
use App\Http\Controllers\Web\LetterController;
use App\Http\Controllers\Web\PinjamanApprovalController;
use App\Http\Controllers\Web\PinjamanController;
use App\Http\Controllers\Web\RiwayatAktivitasController;
use App\Http\Controllers\Web\SimpananApprovalController;
use App\Http\Controllers\Web\SimpananController;
use App\Http\Controllers\Web\SimpananDuplikatController;
use App\Http\Controllers\Web\TransaksiKasController;
use App\Http\Controllers\Web\UserController;
use App\Http\Controllers\Web\UserPreferenceController;
use Illuminate\Support\Facades\Route;
use Laravel\Fortify\Features;

Route::inertia('/', 'welcome', [
    'canRegister' => Features::enabled(Features::registration()),
])->name('home');

Route::middleware(['auth', 'verified'])->group(function () {

    Route::get('/user/bg', [UserPreferenceController::class, 'show']);
    Route::post('/user/bg', [UserPreferenceController::class, 'update']);

    Route::middleware(['role:super-admin|admin'])->group(function () {
        Route::prefix('userManagement')
            ->name('userManagement.')
            ->group(function () {
                Route::get('/', [UserController::class, 'index'])->name('index');

                Route::put('/{user}/update', [UserController::class, 'update'])->name('update');
                Route::post('/user-management', [UserController::class, 'store'])
                    ->name('store');

                Route::put(
                    '/pengaturan-koperasi',
                    [UserController::class, 'updatePengaturanKoperasi']
                )->name('pengaturanKoperasi.update');
                Route::post('/{user}/reset-password', [UserController::class, 'resetPassword'])
                    ->name('resetPassword');
            });
    });
    Route::middleware(['role:super-admin|admin|trial-user'])->group(function () {
        Route::get('/dashboard', [BerandaController::class, 'index'])->name('dashboard');

        Route::prefix('letter')
            ->name('letter.')
            ->group(function () {
                Route::get('/', [LetterController::class, 'index'])
                    ->name('index');
                Route::post('/', [LetterController::class, 'store'])
                    ->name('store');
            });

        Route::prefix('simpanan')
            ->name('simpanan.')
            ->group(function () {
                Route::get('/', [SimpananController::class, 'index'])->name('index');
                Route::post('/', [SimpananController::class, 'store'])->name('store');
                Route::put('/{simpanan}', [SimpananController::class, 'update'])->name('update');

                Route::patch('/{simpanan}/status', [SimpananApprovalController::class, 'updateStatus',])->name('updateStatus');

                Route::get('/approval', [
                    SimpananApprovalController::class,
                    'index',
                ])->name('approval.index');
            });

        Route::prefix('anggota')
            ->name('anggota.')
            ->group(function () {
                Route::get('/', [AnggotaController::class, 'index'])->name('index');

                Route::post('/{user}/keluar', [AnggotaController::class, 'keluar'])
                    ->name('keluar');
            });

        Route::prefix('pinjaman')
            ->name('pinjaman.')
            ->group(function () {
                Route::get('/', [PinjamanController::class, 'index'])->name('index');
                Route::post('/', [PinjamanController::class, 'store'])->name('store');
                Route::put('/{pinjaman}', [PinjamanController::class, 'update'])->name('update');
                Route::delete('/{pinjaman}', [PinjamanController::class, 'destroy'])->name('destroy');

                Route::patch('/{pinjaman}/status_approval', [PinjamanApprovalController::class, 'updateStatus',])->name('updateStatus');

                Route::get('/approval', [
                    PinjamanApprovalController::class,
                    'index',
                ])->name('approval.index');
                Route::get('/{pinjaman}/pdf', [PinjamanApprovalController::class, 'pdf'])
                    ->name('pdf');
            });

        Route::prefix('angsuran')
            ->name('angsuran.')
            ->group(function () {
                Route::get('/', [AngsuranController::class, 'index'])->name('index');
                Route::patch('/{angsuran}/status', [AngsuranController::class, 'updateStatus'])->name('updateStatus');
                Route::patch('/{angsuran}/reject', [AngsuranController::class, 'reject'])->name('reject');
            });

        Route::prefix('transaksikas')
            ->name('transaksikas.')
            ->group(function () {
                Route::get('/', [TransaksiKasController::class, 'index'])->name('index');
                Route::post('/', [TransaksiKasController::class, 'store'])->name('store');
            });

        Route::prefix('laporan')
            ->name('laporan.')
            ->group(function () {   
                Route::get('/transaksi-kas-report', [ExportController::class, 'transaksiKasReport'])
                    ->name('transaksi-kas.report');

                Route::get('/transaksi-kas/export', [ExportController::class, 'transaksiKasExport'])
                    ->name('transaksi-kas.export');
            });

        Route::middleware(['auth', 'role:super-admin'])
            ->group(function () {
                Route::get(
                    '/riwayat-aktivitas',
                    [DevAktiflamaDatabaruController::class, 'index']
                )->name('riwayat-aktivitas.index');

                Route::get(
                    '/inactive-nodata',
                    [DevInactiveNodataController::class, 'index']
                )->name('inactive-nodata.index');

                Route::delete(
                    '/inactive-nodata/{id}',
                    [DevInactiveNodataController::class, 'destroy']
                )->whereNumber('id')
                    ->name('inactive-nodata.destroy');

                Route::delete(
                    '/inactive-nodata/bulk-delete',
                    [DevInactiveNodataController::class, 'bulkDestroy']
                )->name('inactive-nodata.bulk-destroy');
            });
    });
});

require __DIR__ . '/settings.php';
