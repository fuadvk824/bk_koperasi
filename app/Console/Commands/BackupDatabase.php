<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Symfony\Component\Process\Process;

class BackupDatabase extends Command
{
    protected $signature = 'db:backup';
    protected $description = 'Backup database koperasi ke folder storage/app/backup';

    public function handle()
    {
        $backupDir = storage_path('app/backup');

        if (!is_dir($backupDir)) {
            mkdir($backupDir, 0755, true);
        }

        $filename = 'koperasi_' . now()->format('Ymd_His') . '.sql';
        $path = $backupDir . DIRECTORY_SEPARATOR . $filename;

        $mysqldump = 'C:\\laragon\\bin\\mysql\\mysql-8.0.30-winx64\\bin\\mysqldump.exe';

        if (!file_exists($mysqldump)) {
            $this->error('File mysqldump.exe tidak ditemukan: ' . $mysqldump);
            return Command::FAILURE;
        }

        $host = config('database.connections.mysql.host');
        $port = config('database.connections.mysql.port');
        $username = config('database.connections.mysql.username');
        $password = config('database.connections.mysql.password');
        $database = config('database.connections.mysql.database');

        $process = new Process([
            $mysqldump,
            '-h',
            $host,
            '-P',
            (string) $port,
            '-u',
            $username,
            $database,
        ]);

        if ($password !== null && $password !== '') {
            $process->setEnv([
                'MYSQL_PWD' => $password,
            ]);
        }

        try {
            $process->run();

            if (!$process->isSuccessful()) {
                $this->error('Backup database gagal.');
                $this->error($process->getErrorOutput());

                return Command::FAILURE;
            }

            file_put_contents($path, $process->getOutput());

            if (!file_exists($path) || filesize($path) === 0) {
                $this->error('File backup kosong atau gagal dibuat.');

                if (file_exists($path)) {
                    unlink($path);
                }

                return Command::FAILURE;
            }

            $this->info('Backup database berhasil!');
            $this->info('Lokasi: ' . $path);
            $this->info('Ukuran: ' . round(filesize($path) / 1024, 2) . ' KB');

            $files = glob($backupDir . DIRECTORY_SEPARATOR . '*.sql');

            usort($files, function ($a, $b) {
                return filemtime($b) <=> filemtime($a);
            });

            $oldFiles = array_slice($files, 7);

            foreach ($oldFiles as $oldFile) {
                if (unlink($oldFile)) {
                    $this->info('Backup lama dihapus: ' . basename($oldFile));
                }
            }

            $this->info('Total backup tersimpan: ' . min(count($files), 7));

            return Command::SUCCESS;
        } catch (\Throwable $e) {
            $this->error($e->getMessage());

            return Command::FAILURE;
        }
    }
}
