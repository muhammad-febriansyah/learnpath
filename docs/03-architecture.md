# 03 — Arsitektur Sistem

## Layer Arsitektur

```
┌──────────────────────────────────────────────────────────┐
│  PRESENTATION LAYER                                       │
│  React + Inertia.js + TypeScript + shadcn/ui              │
│  (Pages, Components, Hooks)                               │
└──────────────────────────────────────────────────────────┘
                          ▲
                          │ Inertia props (JSON)
                          ▼
┌──────────────────────────────────────────────────────────┐
│  HTTP LAYER                                               │
│  Controllers, Form Requests, Resources, Middleware        │
│  (Tipis — delegasi ke Service/Action)                     │
└──────────────────────────────────────────────────────────┘
                          ▲
                          │
                          ▼
┌──────────────────────────────────────────────────────────┐
│  DOMAIN LAYER                                             │
│  Services, Actions, DTOs, Enums, Events                   │
│  (Business logic murni, framework-agnostic sebisa mungkin)│
└──────────────────────────────────────────────────────────┘
                          ▲
                          │
                          ▼
┌──────────────────────────────────────────────────────────┐
│  DATA LAYER                                               │
│  Eloquent Models, Relations, Scopes, Observers            │
└──────────────────────────────────────────────────────────┘
                          ▲
                          │
                          ▼
┌──────────────────────────────────────────────────────────┐
│  INTEGRATION LAYER                                        │
│  Payment Gateways, AI Providers, Storage, Email, WA       │
└──────────────────────────────────────────────────────────┘
```

**Aturan tegas:**
- Controller **tidak boleh** mengandung business logic. Maksimal: validasi → panggil service/action → return Inertia response.
- Service/Action **tidak boleh** tahu tentang HTTP. Tidak ada `Request`, tidak ada redirect.
- Model **tidak boleh** mengandung business logic kompleks. Cukup relations, scopes, accessor/mutator sederhana.
- Integration layer **wajib** punya interface/contract di domain layer. Implementasi konkret bisa di-swap (Pakasir ↔ Midtrans, OpenAI ↔ Anthropic).

## Multi-Tenancy Strategy

### Pilihan: Single Database, Shared Schema, Tenant ID Column

Alasan: B2C, partner, dan B2B berbagi banyak resource (courses, users, certificates). Multi-database overkill untuk skala awal dan menyulitkan analytics global.

### Implementasi

Setiap tabel yang berisi data tenant punya kolom `tenant_id`:

```php
Schema::create('courses', function (Blueprint $table) {
    $table->id();
    $table->foreignId('tenant_id')->nullable()->constrained()->cascadeOnDelete();
    // tenant_id null = course global (B2C public marketplace)
    // tenant_id terisi = course private milik tenant
    // ...
});
```

### Tenant Resolution

Tenant aktif di-resolve via:
1. **Subdomain** (`acme.learnpath.id` → tenant `acme`) untuk white label
2. **Workspace switcher** (F-003) untuk user multi-role
3. **Session** menyimpan `active_tenant_id` dan `active_role`

```php
// app/Http/Middleware/EnsureTenantContext.php
class EnsureTenantContext
{
    public function handle(Request $request, Closure $next): mixed
    {
        $tenantId = $this->resolveFromSubdomain($request)
            ?? $request->session()->get('active_tenant_id');

        if ($tenantId) {
            $tenant = Tenant::find($tenantId);
            app()->instance(Tenant::class, $tenant);
            // Tersedia di mana saja via app(Tenant::class)
        }

        return $next($request);
    }
}
```

### Global Scope untuk Tenant-aware Model

```php
// app/Models/Scopes/TenantScope.php
class TenantScope implements Scope
{
    public function apply(Builder $builder, Model $model): void
    {
        if (app()->has(Tenant::class)) {
            $builder->where($model->getTable() . '.tenant_id', app(Tenant::class)->id);
        }
    }
}

// app/Models/Course.php
class Course extends Model
{
    protected static function booted(): void
    {
        static::addGlobalScope(new TenantScope);
    }
}
```

Untuk query lintas tenant (Super Admin), pakai `withoutGlobalScope(TenantScope::class)`.

## RBAC Strategy

### Permission Matrix

Pakai **Spatie Laravel Permission** dengan multi-tenant aware. Setiap user punya role per tenant:

```php
// pivot table: model_has_roles
//   model_id | role_id | team_id (= tenant_id) | model_type
```

Aktifkan `teams` di config Spatie Permission, set team ke `tenant_id` aktif.

### Role Hierarchy

```
super_admin  ← internal LearnPath, akses semua
   │
   ├─ tenant_admin       ← Admin tenant B2B / Partner
   │     │
   │     ├─ hr           ← Kelola karyawan & training
   │     ├─ manager      ← Lihat report tim
   │     └─ supervisor   ← Nilai OJT, follow-up tim
   │
   ├─ instructor         ← Trainer / partner content creator
   │
   ├─ reviewer           ← Internal/partner content QA
   │
   ├─ finance            ← Internal finance ops
   │
   ├─ support            ← Internal support
   │
   └─ peserta            ← End user belajar
```

### Permission Examples

```php
// database/seeders/PermissionSeeder.php
$permissions = [
    'courses.view', 'courses.create', 'courses.update', 'courses.delete', 'courses.publish',
    'enrollments.view', 'enrollments.create',
    'ojt.assign', 'ojt.assess', 'ojt.approve',
    'employees.view', 'employees.import',
    'skill-matrix.view', 'skill-matrix.update',
    'payments.view', 'payments.refund',
    'tenants.view', 'tenants.create', 'tenants.update',
    // ...
];
```

### Policy Pattern

```php
// app/Policies/CoursePolicy.php
class CoursePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can('courses.view');
    }

    public function update(User $user, Course $course): bool
    {
        if ($user->hasRole('super_admin')) return true;
        if ($user->hasRole('instructor') && $course->instructor_id === $user->id) return true;
        if ($user->hasRole('tenant_admin') && $course->tenant_id === $user->active_tenant_id) {
            return $user->can('courses.update');
        }
        return false;
    }
}
```

## Workspace Switcher (F-003)

User dengan multiple role bisa switch context tanpa logout:

```typescript
// resources/js/components/workspace-switcher.tsx
<DropdownMenu>
  <DropdownMenuTrigger>{activeWorkspace.label}</DropdownMenuTrigger>
  <DropdownMenuContent>
    {workspaces.map(ws => (
      <DropdownMenuItem onClick={() => switchWorkspace(ws.id)}>
        {ws.label} <Badge>{ws.role}</Badge>
      </DropdownMenuItem>
    ))}
  </DropdownMenuContent>
</DropdownMenu>
```

```php
// POST /workspaces/switch
public function switch(SwitchWorkspaceRequest $request)
{
    $request->user()->switchWorkspace(
        tenantId: $request->tenant_id,
        role: $request->role,
    );

    return redirect()->route('dashboard');
}
```

User model:
```php
public function switchWorkspace(?int $tenantId, string $role): void
{
    abort_unless($this->canAccessWorkspace($tenantId, $role), 403);
    
    session([
        'active_tenant_id' => $tenantId,
        'active_role'      => $role,
    ]);
    
    setPermissionsTeamId($tenantId);  // Spatie teams
}
```

## Event-Driven Architecture

Untuk decouple cross-module dependencies, pakai Laravel Events:

```php
// Saat peserta selesai course
event(new CourseCompleted($enrollment));
```

Listeners:
```php
class IssueCertificateOnCompletion          // Issue cert
class UpdateSkillMatrixOnCompletion         // Update kompetensi
class NotifyParticipantOfCompletion         // Email + WA
class NotifySupervisorOfCompletion          // Untuk B2B
```

### Daftar Domain Events Utama

| Event | Trigger | Listener Utama |
|-------|---------|----------------|
| `UserRegistered` | Setelah register | Send welcome email, create default workspace |
| `OrderPaid` | Webhook Pakasir completed | Enroll user, send confirmation |
| `EnrollmentCreated` | User enrolled course | Track analytics, send first lesson notification |
| `LessonCompleted` | Lesson finished | Update progress, check course completion |
| `CourseCompleted` | All lessons + final passed | Issue cert, update skill matrix |
| `OjtSubmitted` | Peserta submit evidence | Notify supervisor |
| `OjtApproved` | Supervisor approve | Update skill matrix, notify peserta |
| `CertificateIssued` | Cert generated | Update user competency profile |
| `CertificateExpiring` | 30 hari sebelum expiry | Send reminder ke HR + user |
| `SkillGapDetected` | Skill matrix updated | Recommend training |

## Queue Strategy

Pakai Redis + Laravel Horizon. Queue dipisah per priority:

```php
// config/horizon.php
'environments' => [
    'production' => [
        'critical' => ['connection' => 'redis', 'queue' => ['critical'], 'maxProcesses' => 5],
        'default'  => ['connection' => 'redis', 'queue' => ['default'], 'maxProcesses' => 10],
        'low'      => ['connection' => 'redis', 'queue' => ['low'], 'maxProcesses' => 3],
    ],
],
```

- `critical` — webhook payment, cert issuance, OJT approval notification
- `default` — email transactional, progress tracking, AI generation
- `low` — analytics, reporting, bulk imports

## Caching Strategy

| Data | Cache | TTL |
|------|-------|-----|
| User permissions | Redis (Spatie auto-cache) | 24 jam |
| Course catalog list | Redis | 5 menit (invalidate on update) |
| Tenant settings | Redis | 1 jam (invalidate on update) |
| Skill matrix calculation | Database (materialized) | Recalc on event |
| AI response (idempotent prompt) | Redis | 7 hari |

## Storage Path Convention

```
{disk}/
  ├── tenants/
  │   └── {tenant_id}/
  │       ├── branding/             # logo, favicon, banner (public)
  │       ├── certificates/         # generated certs (signed URL)
  │       └── documents/            # SOP, internal docs (signed URL)
  ├── courses/
  │   └── {course_id}/
  │       ├── cover/                # cover image (public)
  │       ├── videos/               # via Cloudflare Stream, not stored here
  │       └── materials/            # PDF, slides (signed URL untuk enrolled only)
  ├── users/
  │   └── {user_id}/
  │       ├── avatar/               # public
  │       └── assignments/          # signed URL
  └── ojt/
      └── {submission_id}/
          ├── evidence/             # foto, video bukti (signed URL)
          └── documents/
```

## Webhook Security

Semua webhook endpoint (Pakasir, dll) wajib:
1. Verifikasi signature kalau gateway support
2. Re-verify via API call (untuk Pakasir, hit `transactiondetail`)
3. IP allowlist kalau IP gateway statis
4. Idempotency key (cek `processed_at` di table `webhook_events`)
5. Rate limiting (60 req/menit per IP)

```php
// app/Http/Controllers/Webhooks/PakasirWebhookController.php
public function handle(PakasirWebhookRequest $request)
{
    DB::transaction(function () use ($request) {
        $event = WebhookEvent::firstOrCreate(
            ['provider' => 'pakasir', 'idempotency_key' => $request->idempotencyKey()],
            ['payload' => $request->all()]
        );

        if ($event->processed_at) {
            return; // Sudah pernah diproses
        }

        // Re-verify ke Pakasir
        $verified = app(PaymentManager::class)
            ->gateway('pakasir')
            ->checkStatus($request->order_id, $request->amount);

        if ($verified->status !== PaymentStatus::COMPLETED) {
            throw new InvalidWebhookException('Status mismatch');
        }

        ProcessPaidOrderJob::dispatch($request->order_id)->onQueue('critical');

        $event->update(['processed_at' => now()]);
    });

    return response()->json(['status' => 'ok']);
}
```

## Konvensi API Versioning

- API publik (untuk integrasi tenant) di-namespace `/api/v1/`
- Webhook di-namespace `/webhooks/`
- Internal API (untuk frontend Inertia) tidak perlu version, pakai web routes biasa
