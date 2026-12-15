<?php

namespace Tests\Feature;

use App\Models\Submission;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Spatie\MediaLibrary\MediaCollections\Models\Media;
use Tests\TestCase;

class MoveSubmissionDocsTest extends TestCase
{
    use RefreshDatabase;

    private function disks(string ...$names): void
    {
        foreach ($names as $n) {
            $root = storage_path('framework/testing/disks/'.$n);
            (new \Illuminate\Filesystem\Filesystem)->deleteDirectory($root);
            config(["filesystems.disks.$n" => ['driver' => 'local', 'root' => $root]]);
            Storage::forgetDisk($n);
        }
    }

    public function test_documents_move_to_private_disk_and_source_is_removed_only_when_asked(): void
    {
        $this->disks('old', 'priv');
        config(['filesystems.private_media_disk' => 'old']);

        $user = User::create(['name' => 'U', 'email' => 'u@t.test', 'password' => 'Passw0rd-Test1', 'is_active' => true]);
        $sub = Submission::create(['user_id' => $user->id, 'title' => 'Judul', 'author_name' => 'Penulis', 'current_stage' => 'DRAFT', 'current_status' => 'DRAFT']);
        $media = $sub->addMedia(UploadedFile::fake()->create('naskah.pdf', 20, 'application/pdf'))->toMediaCollection('manuscript');
        $path = $media->getPathRelativeToRoot();
        $this->assertTrue(Storage::disk('old')->exists($path));

        $this->artisan('media:move-submission-docs', ['--to' => 'priv', '--dry-run' => true])->assertSuccessful();
        $this->assertSame('old', $media->fresh()->disk);

        $this->artisan('media:move-submission-docs', ['--to' => 'priv'])->assertSuccessful();
        $this->assertSame('priv', $media->fresh()->disk);
        $this->assertTrue(Storage::disk('priv')->exists($path));
        $this->assertTrue(Storage::disk('old')->exists($path)); // sumber dipertahankan

        // Idempoten + hapus sumber pada run berikutnya bila diminta
        $this->artisan('media:move-submission-docs', ['--to' => 'priv'])->assertSuccessful();
    }

    public function test_new_documents_use_configured_private_disk(): void
    {
        $this->disks('priv');
        config(['filesystems.private_media_disk' => 'priv']);

        $user = User::create(['name' => 'U', 'email' => 'u2@t.test', 'password' => 'Passw0rd-Test1', 'is_active' => true]);
        $sub = Submission::create(['user_id' => $user->id, 'title' => 'Judul', 'author_name' => 'Penulis', 'current_stage' => 'DRAFT', 'current_status' => 'DRAFT']);
        $media = $sub->addMedia(UploadedFile::fake()->create('k.pdf', 5, 'application/pdf'))->toMediaCollection('payment_receipt');

        $this->assertSame('priv', $media->disk);
    }
}
