<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Book;
use App\Models\Submission;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminStatsController extends Controller
{
    /** Pengelompokan stage → kartu ringkasan dashboard. */
    private const GROUPS = [
        'perlu_tindakan_admin' => [Submission::STAGE_SUBMITTED, Submission::STAGE_ADMIN_REVIEW, Submission::STAGE_ADMIN_APPROVED, Submission::STAGE_LAYOUT_COMPLETED, Submission::STAGE_PERPUSNAS_RESULT_RECEIVED],
        'menunggu_revisi_penulis' => [Submission::STAGE_NEEDS_USER_REVISION_ADMIN, Submission::STAGE_NEEDS_USER_REVISION_EXECUTOR],
        'di_pelaksana' => [Submission::STAGE_ASSIGNED_TO_EXECUTOR, Submission::STAGE_EXECUTOR_REVIEW, Submission::STAGE_EXECUTOR_APPROVED, Submission::STAGE_LAYOUTING],
        'di_perpusnas' => [Submission::STAGE_PERPUSNAS_SUBMISSION, Submission::STAGE_WAITING_PERPUSNAS],
        'selesai' => [Submission::STAGE_COMPLETED],
        'draft' => [Submission::STAGE_DRAFT],
    ];

    /** GET /api/admin/stats */
    public function index(): JsonResponse
    {
        $byStage = Submission::query()->selectRaw('current_stage, count(*) as n')->groupBy('current_stage')->pluck('n', 'current_stage');

        $groups = [];
        foreach (self::GROUPS as $name => $stages) {
            $groups[$name] = (int) collect($stages)->sum(fn ($s) => $byStage[$s] ?? 0);
        }

        return response()->json(['data' => [
            'submissions' => ['total' => (int) $byStage->sum(), ...$groups],
            'users' => [
                'penulis' => User::role('USER')->count(),
                'pelaksana' => User::role('PELAKSANA')->count(),
                'admin' => User::role('ADMIN')->count(),
            ],
            'books' => [
                'total' => Book::count(),
                'tampil' => Book::where('is_published', true)->count(),
            ],
        ]]);
    }

    /** GET /api/admin/audit-logs?action=&page= */
    public function audit(Request $request): JsonResponse
    {
        $request->validate(['action' => ['nullable', 'string', 'max:60']]);

        $q = AuditLog::query()->with('actor:id,name,email')->latest('id');
        if ($a = $request->query('action')) {
            $q->where('action', 'like', str_replace(['%', '_'], ['\%', '\_'], $a).'%');
        }
        $page = $q->paginate(30);

        return response()->json([
            'data' => collect($page->items())->map(fn (AuditLog $l) => [
                'id' => $l->id,
                'action' => $l->action,
                'actor' => $l->actor ? ['name' => $l->actor->name, 'email' => $l->actor->email] : null,
                'target_type' => $l->target_type,
                'target_id' => $l->target_id,
                'meta' => $l->meta,
                'ip' => $l->ip,
                'created_at' => $l->created_at?->toISOString(),
            ])->values(),
            'meta' => ['current_page' => $page->currentPage(), 'last_page' => $page->lastPage(), 'total' => $page->total()],
        ]);
    }
}
