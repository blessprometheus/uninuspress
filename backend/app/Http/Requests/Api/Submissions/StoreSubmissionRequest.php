<?php

namespace App\Http\Requests\Api\Submissions;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Isian Form Pengajuan ISBN. Hanya Judul dan Kepengarangan yang wajib
 * (bertanda * pada catatan pemilik); sisanya opsional saat membuat draf.
 */
class StoreSubmissionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $year = (int) now()->year;

        return [
            'title' => ['required', 'string', 'max:255'],
            'author_name' => ['required', 'string', 'max:255'],
            'synopsis' => ['nullable', 'string', 'max:5000'],
            'category' => ['nullable', 'string', 'max:50'],
            'reader_group' => ['nullable', 'string', 'max:100'],
            'book_type' => ['nullable', 'string', 'in:FIKSI,NON_FIKSI'],
            'expected_month' => ['nullable', 'integer', 'between:1,12'],
            'expected_year' => ['nullable', 'integer', 'between:'.$year.','.($year + 5)],
            'page_count' => ['nullable', 'integer', 'between:1,5000'],
            'book_height' => ['nullable', 'string', 'max:50'],
            'edition' => ['nullable', 'string', 'max:100'],
            'series' => ['nullable', 'string', 'max:150'],
        ];
    }

    public function messages(): array
    {
        return [
            'title.required' => 'Judul buku wajib diisi.',
            'author_name.required' => 'Kepengarangan (penulis/editor) wajib diisi.',
            'book_type.in' => 'Jenis pustaka harus Fiksi atau Non Fiksi.',
            'expected_month.between' => 'Bulan terbit harus 1–12.',
            'expected_year.between' => 'Tahun perkiraan terbit tidak valid.',
            'page_count.between' => 'Jumlah halaman harus antara 1 dan 5000.',
        ];
    }
}
