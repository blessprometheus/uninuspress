<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

/** Konten situs publik yang dapat diedit admin (ADR-006). */
class SiteContent extends Model
{
    public const CACHE_KEY = 'site_content.all';

    /** Daftar key yang boleh disimpan (whitelist). */
    public const KEYS = [
        'home.hero',
        'home.services',
        'home.benefits',
        'home.steps',
        'home.stats',
        'packages',
        'about.paragraphs',
        'about.pillars',
        'about.team',
        'layanan.steps',
        'layanan.requirements',
        'layanan.details',
        'contact.items',
    ];

    protected $fillable = ['key', 'value', 'updated_by'];

    protected function casts(): array
    {
        return ['value' => 'array'];
    }

    /** @return array<string, mixed> key => value (hanya yang sudah pernah diedit) */
    public static function allCached(): array
    {
        return Cache::remember(self::CACHE_KEY, 300, fn () => static::query()->pluck('value', 'key')->all());
    }

    public static function flush(): void
    {
        Cache::forget(self::CACHE_KEY);
    }
}
