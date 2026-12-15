<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminStatsTest extends TestCase
{
    use RefreshDatabase;

    private function as(string $role): void
    {
        $u = User::create(['name' => $role, 'email' => "$role@t.test", 'password' => 'Passw0rd-Test1', 'is_active' => true]);
        $u->assignRole($role);
        Sanctum::actingAs($u);
    }

    public function test_only_admin_reads_stats_and_audit(): void
    {
        $this->seed(RoleSeeder::class);
        $this->as('USER');
        $this->getJson('/api/admin/stats')->assertForbidden();
        $this->getJson('/api/admin/audit-logs')->assertForbidden();
    }

    public function test_admin_gets_stats_shape_and_audit_list(): void
    {
        $this->seed(RoleSeeder::class);
        $this->as('ADMIN');
        $this->getJson('/api/admin/stats')->assertOk()
            ->assertJsonStructure(['data' => ['submissions' => ['total', 'perlu_tindakan_admin', 'selesai'], 'users' => ['penulis', 'pelaksana', 'admin'], 'books' => ['total', 'tampil']]])
            ->assertJsonPath('data.users.admin', 2);
        $this->postJson('/api/admin/users', ['name' => 'B', 'email' => 'b@t.test', 'role' => 'USER', 'password' => 'Rahasia12345'])->assertCreated();
        $this->getJson('/api/admin/audit-logs?action=user')->assertOk()->assertJsonPath('data.0.action', 'user.create')->assertJsonPath('data.0.actor.name', 'ADMIN');
    }
}
