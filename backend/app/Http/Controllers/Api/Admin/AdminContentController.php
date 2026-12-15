<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\SiteContent;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class AdminContentController extends Controller
{
    private const MAX_DEPTH = 4;
    private const MAX_ITEMS = 50;
    private const MAX_STRING = 2000;

    /** GET /api/admin/content */
    public function index(): JsonResponse
    {
        $rows = SiteContent::query()->get(['key', 'updated_by', 'updated_at'])->mapWithKeys(fn ($r) => [
            $r->key => ['updated_at' => $r->updated_at?->toISOString(), 'updated_by' => $r->updated_by],
        ]);

        return response()->json([
            'data' => (object) SiteContent::query()->pluck('value', 'key')->all(),
            'meta' => (object) $rows->all(),
            'keys' => SiteContent::KEYS,
        ]);
    }

    /** PUT /api/admin/content/{key} — body: { value: <objek|daftar> } */
    public function update(Request $request, string $key): JsonResponse
    {
        $this->assertKey($key);
        $request->validate(['value' => ['required']]);

        $value = $request->input('value');
        if (! is_array($value)) {
            throw ValidationException::withMessages(['value' => 'Isi konten harus berupa objek atau daftar.']);
        }
        $this->validateNode($value, 0);

        SiteContent::updateOrCreate(['key' => $key], ['value' => $value, 'updated_by' => $request->user()->id]);
        SiteContent::flush();
        AuditLog::record($request, 'content.update', 'site_content', $key);

        return response()->json(['message' => 'Konten disimpan.', 'key' => $key]);
    }

    /** DELETE /api/admin/content/{key} — kembali ke teks bawaan. */
    public function reset(Request $request, string $key): JsonResponse
    {
        $this->assertKey($key);
        SiteContent::where('key', $key)->delete();
        SiteContent::flush();
        AuditLog::record($request, 'content.reset', 'site_content', $key);

        return response()->json(['message' => 'Konten dikembalikan ke teks bawaan.', 'key' => $key]);
    }

    private function assertKey(string $key): void
    {
        abort_unless(in_array($key, SiteContent::KEYS, true), 404, 'Bagian konten tidak dikenal.');
    }

    /** Hanya teks polos/boolean, batas kedalaman, jumlah item & panjang; tanpa tag HTML. */
    private function validateNode(mixed $node, int $depth): void
    {
        if ($depth > self::MAX_DEPTH) {
            throw ValidationException::withMessages(['value' => 'Struktur konten terlalu dalam.']);
        }
        if (is_array($node)) {
            if (count($node) > self::MAX_ITEMS) {
                throw ValidationException::withMessages(['value' => 'Jumlah item melebihi batas ('.self::MAX_ITEMS.').']);
            }
            foreach ($node as $k => $child) {
                if (is_string($k) && strlen($k) > 40) {
                    throw ValidationException::withMessages(['value' => 'Nama field terlalu panjang.']);
                }
                $this->validateNode($child, $depth + 1);
            }

            return;
        }
        if (is_string($node)) {
            if (mb_strlen($node) > self::MAX_STRING) {
                throw ValidationException::withMessages(['value' => 'Teks terlalu panjang (maks. '.self::MAX_STRING.' karakter).']);
            }
            if ($node !== strip_tags($node)) {
                throw ValidationException::withMessages(['value' => 'Tag HTML tidak diperbolehkan; gunakan teks biasa.']);
            }

            return;
        }
        if (is_bool($node) || is_null($node) || is_int($node) || is_float($node)) {
            return;
        }
        throw ValidationException::withMessages(['value' => 'Tipe data tidak didukung.']);
    }
}
