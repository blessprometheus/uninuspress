<?php

namespace App\Http\Requests\Api\Submissions;

use App\Models\Submission;
use Illuminate\Foundation\Http\FormRequest;

class UploadDocumentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $file = ['required', 'file'];

        // Lampiran Form ISBN: PDF/DOC/DOCX, maks 10 MB. Koleksi lama tidak diubah.
        if (in_array($this->input('collection'), Submission::isbnAttachmentCollections(), true)) {
            $file = ['required', 'file', 'mimes:pdf,doc,docx', 'max:10240'];
        }

        return [
            'file' => $file,
            'collection' => [
                'required',
                'string',
                'in:'.implode(',', Submission::requiredUserDocumentCollections()),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'collection.in' => 'Jenis dokumen tidak valid.',
            'file.required' => 'File wajib diunggah.',
            'file.mimes' => 'Format file harus PDF, DOC, atau DOCX.',
            'file.max' => 'Ukuran file maksimal 10 MB.',
        ];
    }
}
