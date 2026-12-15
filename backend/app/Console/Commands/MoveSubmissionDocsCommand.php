<?php

namespace App\Console\Commands;

use App\Models\Submission;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;
use Spatie\MediaLibrary\MediaCollections\Models\Media;
use Spatie\MediaLibrary\Support\PathGenerator\PathGeneratorFactory;

/**
 * Pindahkan dokumen pengajuan yang sudah ada ke disk privat (ADR-008).
 * Aman diulang: yang sudah di disk tujuan dilewati; sumber hanya dihapus
 * bila --delete-source dan salinan terverifikasi (ukuran sama).
 */
class MoveSubmissionDocsCommand extends Command
{
    protected $signature = 'media:move-submission-docs {--to= : Disk tujuan (default: filesystems.private_media_disk)} {--dry-run} {--delete-source}';

    protected $description = 'Pindahkan dokumen pengajuan ke disk privat';

    public function handle(): int
    {
        $to = $this->option('to') ?: config('filesystems.private_media_disk');
        $dry = (bool) $this->option('dry-run');
        $delete = (bool) $this->option('delete-source');

        $items = Media::query()->where('model_type', Submission::class)->where('disk', '!=', $to)->orderBy('id')->get();
        $this->info("Disk tujuan: {$to} — {$items->count()} berkas untuk dipindah".($dry ? ' (dry-run)' : ''));

        $moved = $failed = 0;
        foreach ($items as $media) {
            $path = PathGeneratorFactory::create($media)->getPath($media).$media->file_name;
            $from = Storage::disk($media->disk);
            $dest = Storage::disk($to);

            if (! $from->exists($path)) {
                $this->error("#{$media->id} {$path}: tidak ada di {$media->disk}");
                $failed++;
                continue;
            }
            if ($dry) {
                $this->line("#{$media->id} {$media->disk}:{$path} → {$to}");
                continue;
            }

            try {
                $stream = $from->readStream($path);
                $dest->writeStream($path, $stream, ['visibility' => 'private']);
                if (is_resource($stream)) {
                    fclose($stream);
                }
                if (! $dest->exists($path) || $dest->size($path) !== $from->size($path)) {
                    throw new \RuntimeException('verifikasi ukuran gagal');
                }

                $oldDisk = $media->disk;
                $media->disk = $to;
                if ($media->conversions_disk === $oldDisk) {
                    $media->conversions_disk = $to;
                }
                $media->save();

                if ($delete) {
                    $from->delete($path);
                }
                $this->line("#{$media->id} dipindah".($delete ? ' (sumber dihapus)' : ''));
                $moved++;
            } catch (\Throwable $e) {
                $this->error("#{$media->id} {$path}: {$e->getMessage()}");
                $failed++;
            }
        }

        $this->info("Selesai. Dipindah: {$moved}, gagal: {$failed}.");

        return $failed > 0 ? self::FAILURE : self::SUCCESS;
    }
}
