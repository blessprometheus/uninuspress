<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Isian Form Pengajuan ISBN (catatan pemilik 2026-12-17).
 * Judul = title, Kepengarangan = author_name, Deskripsi/abstrak = synopsis
 * (sudah ada). Kolom di bawah semuanya nullable agar pengajuan lama tetap valid.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('submissions', function (Blueprint $table) {
            $table->string('reader_group', 100)->nullable()->after('synopsis');
            $table->string('book_type', 20)->nullable()->after('reader_group');
            $table->unsignedTinyInteger('expected_month')->nullable()->after('book_type');
            $table->unsignedSmallInteger('expected_year')->nullable()->after('expected_month');
            $table->unsignedSmallInteger('page_count')->nullable()->after('expected_year');
            $table->string('book_height', 50)->nullable()->after('page_count');
            $table->string('edition', 100)->nullable()->after('book_height');
            $table->string('series', 150)->nullable()->after('edition');
        });
    }

    public function down(): void
    {
        Schema::table('submissions', function (Blueprint $table) {
            $table->dropColumn([
                'reader_group', 'book_type', 'expected_month', 'expected_year',
                'page_count', 'book_height', 'edition', 'series',
            ]);
        });
    }
};
