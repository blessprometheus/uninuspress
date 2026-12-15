<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Batas umum API (dipakai throttleApi() di bootstrap/app.php):
        // 120/menit per user terautentikasi, atau per IP bila belum login.
        RateLimiter::for('api', fn (Request $request) => Limit::perMinute(120)
            ->by($request->user()?->id ?: $request->ip()));

        // Login: 5x per menit per kombinasi email+IP (anti brute-force).
        RateLimiter::for('login', fn (Request $request) => Limit::perMinute(5)
            ->by(strtolower((string) $request->input('email')).'|'.$request->ip()));

        // Register & lupa password: 5x per menit per IP (anti spam).
        RateLimiter::for('auth-public', fn (Request $request) => Limit::perMinute(5)->by($request->ip()));
    }
}
