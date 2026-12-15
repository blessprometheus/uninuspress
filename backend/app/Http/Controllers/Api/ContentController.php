<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SiteContent;
use Illuminate\Http\JsonResponse;

class ContentController extends Controller
{
    /** GET /api/content — publik; hanya key yang sudah diedit admin. */
    public function index(): JsonResponse
    {
        return response()->json(['data' => (object) SiteContent::allCached()])
            ->header('Cache-Control', 'public, max-age=30');
    }
}
