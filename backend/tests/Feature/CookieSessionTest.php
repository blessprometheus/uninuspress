<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CookieSessionTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_sets_httponly_cookie_and_does_not_leak_token_in_body(): void
    {
        $this->seed(RoleSeeder::class);
        $u = User::create(['name' => 'A', 'email' => 'a@t.test', 'password' => 'Passw0rd-Test1', 'is_active' => true]);
        $u->assignRole('USER');

        $res = $this->postJson('/api/auth/login', ['email' => 'a@t.test', 'password' => 'Passw0rd-Test1'])->assertOk();
        $res->assertJsonMissingPath('token');

        $cookie = $res->getCookie('press_session', false);
        $this->assertNotNull($cookie);
        $this->assertTrue($cookie->isHttpOnly());
        $this->assertSame('lax', $cookie->getSameSite());

        // Cookie saja sudah cukup untuk mengakses endpoint terautentikasi.
        $this->call('GET', '/api/auth/me', [], ['press_session' => $cookie->getValue()], [], ['HTTP_ACCEPT' => 'application/json'])
            ->assertOk()->assertJsonPath('user.email', 'a@t.test');

        // Tanpa cookie → 401.
        $this->refreshApplication();
        $this->getJson('/api/auth/me')->assertUnauthorized();
    }
}
