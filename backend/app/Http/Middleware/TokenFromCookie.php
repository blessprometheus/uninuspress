<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Sesi login disimpan di cookie HttpOnly (tidak terbaca JavaScript → kebal
 * pencurian token lewat XSS). Middleware ini meneruskan isinya sebagai
 * Bearer token ke guard Sanctum bila request belum membawa header Authorization.
 */
class TokenFromCookie
{
    public const COOKIE = 'press_session';

    public function handle(Request $request, Closure $next): Response
    {
        if (! $request->headers->has('Authorization')) {
            $token = $request->cookie(self::COOKIE);
            if (is_string($token) && $token !== '') {
                $request->headers->set('Authorization', 'Bearer '.$token);
            }
        }

        return $next($request);
    }
}
