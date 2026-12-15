<?php

namespace Tests\Feature;

use App\Models\SiteContent;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminContentTest extends TestCase
{
    use RefreshDatabase;

    private function as(string $role): void
    {
        $u = User::create(['name' => $role, 'email' => "$role@t.test", 'password' => 'Passw0rd-Test1', 'is_active' => true]);
        $u->assignRole($role);
        Sanctum::actingAs($u);
    }

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);
    }

    public function test_public_content_is_readable_without_login(): void
    {
        $this->getJson('/api/content')->assertOk()->assertJsonStructure(['data']);
    }

    public function test_non_admin_cannot_edit(): void
    {
        $this->as('USER');
        $this->putJson('/api/admin/content/home.hero', ['value' => ['title1' => 'x']])->assertForbidden();
    }

    public function test_admin_saves_and_public_sees_it_then_resets(): void
    {
        $this->as('ADMIN');
        $this->putJson('/api/admin/content/home.hero', ['value' => ['title1' => 'Halo']])->assertOk();
        $this->assertSame('Halo', $this->getJson('/api/content')->json('data')['home.hero']['title1']);
        $this->deleteJson('/api/admin/content/home.hero')->assertOk();
        $this->assertSame(0, SiteContent::count());
        $this->assertDatabaseHas('audit_logs', ['action' => 'content.update']);
    }

    public function test_unknown_key_and_html_are_rejected(): void
    {
        $this->as('ADMIN');
        $this->putJson('/api/admin/content/rahasia', ['value' => ['a' => 'b']])->assertNotFound();
        $this->putJson('/api/admin/content/home.hero', ['value' => ['title1' => '<script>alert(1)</script>']])->assertUnprocessable();
        $this->putJson('/api/admin/content/home.hero', ['value' => ['t' => str_repeat('a', 2001)]])->assertUnprocessable();
    }
}
