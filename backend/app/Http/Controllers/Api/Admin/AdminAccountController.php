<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Submission;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

/**
 * Manajemen akun oleh ADMIN (ADR-007): USER, PELAKSANA, dan ADMIN.
 * Hapus akun bersifat permanen (keputusan pemilik, 2026-12-15).
 */
class AdminAccountController extends Controller
{
    private const ROLES = ['USER', 'PELAKSANA', 'ADMIN'];

    private function resource(User $u): array
    {
        return [
            'id' => $u->id,
            'name' => $u->name,
            'email' => $u->email,
            'phone' => $u->phone,
            'roles' => $u->getRoleNames(),
            'is_active' => $u->is_active,
            'created_at' => $u->created_at?->toISOString(),
        ];
    }

    /** GET /api/admin/users?role=&q=&page= */
    public function index(Request $request): JsonResponse
    {
        $request->validate([
            'role' => ['nullable', Rule::in(self::ROLES)],
            'q' => ['nullable', 'string', 'max:100'],
        ]);

        $query = User::query()->with('roles')->orderBy('name');
        if ($role = $request->query('role')) {
            $query->role($role);
        }
        if ($q = trim((string) $request->query('q'))) {
            $like = '%'.str_replace(['%', '_'], ['\%', '\_'], mb_strtolower($q)).'%';
            $query->where(fn ($w) => $w->whereRaw('LOWER(name) LIKE ?', [$like])
                ->orWhereRaw('LOWER(email) LIKE ?', [$like]));
        }

        $page = $query->paginate(20);

        return response()->json([
            'data' => collect($page->items())->map(fn (User $u) => $this->resource($u))->values(),
            'meta' => [
                'current_page' => $page->currentPage(),
                'last_page' => $page->lastPage(),
                'total' => $page->total(),
            ],
        ]);
    }

    /** POST /api/admin/users */
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'phone' => ['nullable', 'string', 'max:30'],
            'role' => ['required', Rule::in(self::ROLES)],
            'password' => ['required', 'string', Password::min(10)->letters()->numbers()],
        ]);

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'phone' => $data['phone'] ?? null,
            'password' => Hash::make($data['password']),
            'is_active' => true,
        ]);
        $user->assignRole($data['role']);

        AuditLog::record($request, 'user.create', 'user', $user->id, ['role' => $data['role'], 'email' => $user->email]);

        return response()->json(['message' => 'Akun berhasil dibuat.', 'data' => $this->resource($user)], 201);
    }

    /** PATCH /api/admin/users/{user} — nama, email, telepon, aktif; password opsional. */
    public function update(Request $request, User $user): JsonResponse
    {
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'email' => ['sometimes', 'string', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'phone' => ['sometimes', 'nullable', 'string', 'max:30'],
            'is_active' => ['sometimes', 'boolean'],
            'password' => ['sometimes', 'string', Password::min(10)->letters()->numbers()],
        ]);

        if (array_key_exists('is_active', $data) && ! $data['is_active']) {
            if ($error = $this->cannotRemove($request, $user, 'dinonaktifkan')) {
                return response()->json(['message' => $error], 422);
            }
        }

        $changed = array_keys($data);
        if (isset($data['password'])) {
            $data['password'] = Hash::make($data['password']);
            $user->tokens()->delete(); // paksa login ulang setelah reset password
        }
        if (isset($data['is_active']) && ! $data['is_active']) {
            $user->tokens()->delete();
        }

        $user->fill($data)->save();

        AuditLog::record($request, 'user.update', 'user', $user->id, ['fields' => $changed]);

        return response()->json(['message' => 'Akun diperbarui.', 'data' => $this->resource($user->fresh('roles'))]);
    }

    /** DELETE /api/admin/users/{user} — permanen. */
    public function destroy(Request $request, User $user): JsonResponse
    {
        if ($error = $this->cannotRemove($request, $user, 'dihapus')) {
            return response()->json(['message' => $error], 422);
        }

        // Pelaksana yang masih memegang pengajuan aktif akan membuat alur macet.
        if ($user->hasRole('PELAKSANA')) {
            $active = Submission::where('assigned_executor_id', $user->id)
                ->where('current_stage', '!=', Submission::STAGE_COMPLETED)
                ->count();
            if ($active > 0) {
                return response()->json([
                    'message' => "Pelaksana masih memegang {$active} pengajuan yang belum selesai. Selesaikan atau nonaktifkan akunnya saja.",
                ], 422);
            }
        }

        $summary = ['email' => $user->email, 'roles' => $user->getRoleNames()->all()];

        DB::transaction(function () use ($user, &$summary): void {
            // Hapus via Eloquent agar berkas (media/S3) ikut terhapus; riwayat ikut cascade.
            $submissions = Submission::where('user_id', $user->id)->get();
            $summary['submissions_deleted'] = $submissions->count();
            $submissions->each->delete();

            $user->tokens()->delete();
            $user->delete();
        });

        AuditLog::record($request, 'user.delete', 'user', $user->id, $summary);

        return response()->json(['message' => 'Akun dihapus permanen.']);
    }

    /** Pagar umum untuk nonaktifkan/hapus. Mengembalikan pesan galat atau null. */
    private function cannotRemove(Request $request, User $user, string $verb): ?string
    {
        if ($request->user()->id === $user->id) {
            return "Akun Anda sendiri tidak dapat {$verb}.";
        }
        if ($user->hasRole('ADMIN') && $user->is_active) {
            $others = User::role('ADMIN')->where('is_active', true)->where('id', '!=', $user->id)->count();
            if ($others === 0) {
                return 'Tidak boleh: ini satu-satunya Admin aktif.';
            }
        }

        return null;
    }
}
