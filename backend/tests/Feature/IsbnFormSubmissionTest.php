<?php

namespace Tests\Feature;

use App\Models\Submission;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class IsbnFormSubmissionTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);

        $root = storage_path('framework/testing/disks/isbn');
        (new \Illuminate\Filesystem\Filesystem)->deleteDirectory($root);
        config([
            'filesystems.disks.isbn' => ['driver' => 'local', 'root' => $root],
            'filesystems.private_media_disk' => 'isbn',
        ]);
        Storage::forgetDisk('isbn');

        $this->user = User::create(['name' => 'Pemohon', 'email' => 'pemohon@t.test', 'password' => 'Passw0rd-Test1', 'is_active' => true]);
        $this->user->assignRole('USER');
        Sanctum::actingAs($this->user);
    }

    public function test_draft_stores_isbn_form_fields(): void
    {
        $year = now()->year;

        $this->postJson('/api/submissions', [
            'title' => 'Hukum Perdata',
            'author_name' => 'Dr. Budi',
            'reader_group' => 'Mahasiswa',
            'book_type' => 'NON_FIKSI',
            'expected_month' => 8,
            'expected_year' => $year,
            'synopsis' => 'Abstrak buku.',
            'page_count' => 220,
            'book_height' => 'UNESCO (15,5 x 23 cm)',
            'edition' => 'Edisi 2',
            'series' => 'Seri Hukum',
        ])->assertCreated()
            ->assertJsonPath('data.book_type', 'NON_FIKSI')
            ->assertJsonPath('data.page_count', 220)
            ->assertJsonPath('data.expected_month', 8)
            ->assertJsonPath('data.edition', 'Edisi 2');

        $this->assertDatabaseHas('submissions', ['title' => 'Hukum Perdata', 'series' => 'Seri Hukum']);
    }

    public function test_only_title_and_author_are_required(): void
    {
        $this->postJson('/api/submissions', [])->assertUnprocessable()
            ->assertJsonValidationErrors(['title', 'author_name']);

        $this->postJson('/api/submissions', ['title' => 'A', 'author_name' => 'B'])->assertCreated();
    }

    public function test_invalid_isbn_form_values_are_rejected(): void
    {
        $this->postJson('/api/submissions', [
            'title' => 'A', 'author_name' => 'B',
            'book_type' => 'KOMIK', 'expected_month' => 13, 'expected_year' => 1999, 'page_count' => 0,
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['book_type', 'expected_month', 'expected_year', 'page_count']);
    }

    public function test_isbn_attachment_accepts_pdf_and_rejects_other_formats(): void
    {
        $id = $this->postJson('/api/submissions', ['title' => 'A', 'author_name' => 'B'])->json('data.id');

        $this->postJson("/api/submissions/$id/documents", [
            'collection' => 'originality_letter',
            'file' => UploadedFile::fake()->create('surat.pdf', 100, 'application/pdf'),
        ])->assertCreated();

        $this->postJson("/api/submissions/$id/documents", [
            'collection' => 'foreword',
            'file' => UploadedFile::fake()->create('x.exe', 10, 'application/octet-stream'),
        ])->assertUnprocessable()->assertJsonValidationErrors(['file']);

        $this->postJson("/api/submissions/$id/documents", [
            'collection' => 'foreword',
            'file' => UploadedFile::fake()->create('besar.pdf', 11000, 'application/pdf'),
        ])->assertUnprocessable()->assertJsonValidationErrors(['file']);
    }

    public function test_submit_requires_all_isbn_attachments(): void
    {
        $id = $this->postJson('/api/submissions', ['title' => 'A', 'author_name' => 'B'])->json('data.id');

        // Lengkapi hanya dokumen lama → masih kurang lampiran ISBN.
        foreach (['synopsis', 'manuscript', 'cover_front', 'cover_back', 'payment_receipt', 'plagiarism_check'] as $c) {
            $this->postJson("/api/submissions/$id/documents", [
                'collection' => $c,
                'file' => UploadedFile::fake()->create("$c.pdf", 10, 'application/pdf'),
            ])->assertCreated();
        }

        $this->postJson("/api/submissions/$id/submit")
            ->assertUnprocessable()
            ->assertJsonPath('errors.submission.0', fn ($m) => str_contains($m, 'isbn_request_letter') && str_contains($m, 'dummy_file'));

        foreach (Submission::isbnAttachmentCollections() as $c) {
            $this->postJson("/api/submissions/$id/documents", [
                'collection' => $c,
                'file' => UploadedFile::fake()->create("$c.pdf", 10, 'application/pdf'),
            ])->assertCreated();
        }

        $this->postJson("/api/submissions/$id/submit")->assertOk()
            ->assertJsonPath('data.current_stage', Submission::STAGE_SUBMITTED);
    }
}
