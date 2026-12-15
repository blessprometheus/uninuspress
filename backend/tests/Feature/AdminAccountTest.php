<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminAccountTest extends TestCase
{
    use RefreshDatabase;

    private function actor(string $role): User
    {
        $u = User::create(['name' => ucfirst($role), 'email' => strtolower($role).'@t.test', 'password' => 'Passw0rd-Test1', 'is_active' => true]);
        $u->assignRole($role);

        return $u;
    }

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);
    }

    public function test_non_admin_cannot_manage_accounts(): void
    {
        Sanctum::actingAs($this->actor('USER'));
        $this->getJson('/api/admin/users')->assertForbidden();
        $this->postJson('/api/admin/users', [])->assertForbidden();
    }

    public function test_admin_creates_account_with_role_and_audit_log(): void
    {
        Sanctum::actingAs($this->actor('ADMIN'));
        $this->postJson('/api/admin/users', [
            'name' => 'Budi', 'email' => 'budi@t.test', 'role' => 'PELAKSANA', 'password' => 'Rahasia12345',
        ])->assertCreated()->assertJsonPath('data.roles.0', 'PELAKSANA');

        $this->assertTrue(User::where('email', 'budi@t.test')->first()->hasRole('PELAKSANA'));
        $this->assertDatabaseHas('audit_logs', ['action' => 'user.create']);
    }

    public function test_weak_password_is_rejected(): void
    {
        Sanctum::actingAs($this->actor('ADMIN'));
        $this->postJson('/api/admin/users', [
            'name' => 'X', 'email' => 'x@t.test', 'role' => 'USER', 'password' => 'pendek1',
        ])->assertUnprocessable();
    }

    public function test_admin_cannot_delete_self_or_last_admin(): void
    {
        $admin = $this->actor('ADMIN');
        Sanctum::actingAs($admin);
        $this->deleteJson("/api/admin/users/{$admin->id}")->assertUnprocessable();
        $this->patchJson("/api/admin/users/{$admin->id}", ['is_active' => false])->assertUnprocessable();
    }

    public function test_admin_deletes_user_permanently(): void
    {
        Sanctum::actingAs($this->actor('ADMIN'));
        $target = $this->actor('USER');
        $this->deleteJson("/api/admin/users/{$target->id}")->assertOk();

        $this->assertDatabaseMissing('users', ['id' => $target->id]);
        $this->assertSame(1, AuditLog::where('action', 'user.delete')->count());
    }

    public function test_deactivate_revokes_tokens_and_blocks_login(): void
    {
        Sanctum::actingAs($this->actor('ADMIN'));
        $target = $this->actor('USER');
        $target->createToken('t');
        $this->patchJson("/api/admin/users/{$target->id}", ['is_active' => false])->assertOk();

        $this->assertSame(0, $target->tokens()->count());
        $this->postJson('/api/auth/login', ['email' => $target->email, 'password' => 'Passw0rd-Test1'])->assertForbidden();
    }
}
