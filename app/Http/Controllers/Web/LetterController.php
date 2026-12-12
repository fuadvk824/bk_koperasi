<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\Letter;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;

class LetterController extends Controller
{
    public function index()
    {
        $letterAktif = Letter::with('uploader:id,name')
            ->where('active', true)
            ->first();

        $riwayat = Letter::with('uploader:id,name')
            ->orderByDesc('version')
            ->get()
            ->map(function ($letter) {
                return [
                    'id' => $letter->id,
                    'version' => $letter->version,
                    'judul' => $letter->judul,
                    'original_name' => $letter->original_name,
                    'file_size' => $letter->file_size,
                    'file_url' => asset('storage/' . $letter->file_path),
                    'active' => $letter->active,
                    'uploaded_by' => $letter->uploader?->name,
                    'created_at' => $letter->created_at,
                ];
            });

        return Inertia::render('letter/index', [
            'letterAktif' => $letterAktif ? [
                'id' => $letterAktif->id,
                'version' => $letterAktif->version,
                'judul' => $letterAktif->judul,
                'original_name' => $letterAktif->original_name,
                'file_url' => asset('storage/' . $letterAktif->file_path),
                'created_at' => $letterAktif->created_at,
            ] : null,

            'riwayat' => $riwayat,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'judul' => ['required', 'string', 'max:255'],
            'file' => [
                'required',
                'file',
                'mimes:pdf',
                'mimetypes:application/pdf',
                'max:5120',
            ],
        ]);

        $file = $request->file('file');
        $filename = Str::uuid() . '.pdf';

        $filePath = $file->storeAs(
            'letter',
            $filename,
            'public'
        );

        if (!$filePath) {
            return back()->withErrors([
                'file' => 'Gagal menyimpan file PDF.',
            ]);
        }

        try {
            DB::transaction(function () use (
                $validated,
                $file,
                $filePath,
                $request
            ) {
                $letterLama = Letter::where('active', true)
                    ->lockForUpdate()
                    ->first();

                $lastVersion = Letter::lockForUpdate()
                    ->max('version') ?? 0;

                Letter::where('active', true)
                    ->update(['active' => false]);

                $letterBaru = Letter::create([
                    'version' => $lastVersion + 1,
                    'judul' => $validated['judul'],
                    'file_path' => $filePath,
                    'original_name' => $file->getClientOriginalName(),
                    'file_size' => $file->getSize(),
                    'active' => true,
                    'uploaded_by' => $request->user()->id,
                ]);

                DB::table('activity_logs')->insert([
                    'by_admin' => $request->user()->id,
                    'user_id' => null,
                    'jenis_update' => $letterLama
                        ? 'update_letter'
                        : 'upload_letter',
                    'old' => $letterLama
                        ? json_encode([
                            'id' => $letterLama->id,
                            'version' => $letterLama->version,
                            'judul' => $letterLama->judul,
                            'file_path' => $letterLama->file_path,
                        ])
                        : null,
                    'new' => json_encode([
                        'id' => $letterBaru->id,
                        'version' => $letterBaru->version,
                        'judul' => $letterBaru->judul,
                        'file_path' => $letterBaru->file_path,
                        'original_name' => $letterBaru->original_name,
                    ]),
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            });
        } catch (\Throwable $e) {
            Storage::disk('public')->delete($filePath);

            throw $e;
        }

        return redirect()
            ->route('letter.index')
            ->with('success', 'Letter berhasil diunggah.');
    }
}
