<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Di belakang nginx: tanpa ini semua request tampak berasal dari IP container
        // nginx, sehingga rate limit per-IP akan bocor ke semua pengguna.
        $middleware->trustProxies(at: '*');
        $middleware->throttleApi();

        // API tidak punya halaman login: token tidak valid/kedaluwarsa harus 401 JSON,
        // bukan redirect ke route 'login' yang tidak ada (500).
        $middleware->redirectGuestsTo(fn (Request $request) => $request->is('api/*') ? null : '/masuk');

        $middleware->api(prepend: [\App\Http\Middleware\TokenFromCookie::class]);

        $middleware->alias([
            'role' => \Spatie\Permission\Middleware\RoleMiddleware::class,
            'permission' => \Spatie\Permission\Middleware\PermissionMiddleware::class,
            'role_or_permission' => \Spatie\Permission\Middleware\RoleOrPermissionMiddleware::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
    })->create();
