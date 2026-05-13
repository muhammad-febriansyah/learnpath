# 08 — Flow B2B Corporate LMS

> Segmen B2B adalah core revenue jangka panjang. Perusahaan beli paket seat untuk training karyawan, dengan OJT, Skill Matrix, dan compliance reporting.

## Aktor

- **Sales Internal** — handle deal & onboarding tenant baru
- **Tenant Admin** — owner di sisi perusahaan klien, kelola semua
- **HR** — kelola karyawan, assign training
- **Manager** — lihat report tim
- **Supervisor** — nilai OJT, monitor tim
- **Karyawan (Peserta)** — terima assignment, belajar, OJT

## Fitur B2B (F-037 sampai F-048)

| ID | Fitur | Esensi |
|----|-------|--------|
| F-037 | Tenant Dashboard | Overview metrik tenant |
| F-038 | Employee Management | CRUD karyawan + bulk import |
| F-039 | Position & Department | Struktur organisasi |
| F-040 | Bulk Import Employee | CSV/Excel |
| F-041 | SSO Integration | SAML/OIDC untuk enterprise |
| F-042 | Training Assignment | Assign course/path ke karyawan |
| F-043 | Mandatory Training | Wajib selesai sebelum tenggat |
| F-044 | Compliance Report | Status training per karyawan |
| F-045 | Branch & Region | Multi-cabang |
| F-046 | Tenant Branding | Logo, warna, custom domain |
| F-047 | B2B Billing & Invoice | Invoice manual, tagihan kontrak |
| F-048 | Seat Management | Quota & alokasi seat |

## Flow 1: Sales → Tenant Onboarding

```
┌────────────────┐
│  1. Sales      │  Sales internal create tenant via Super Admin panel
│   Create       │  POST /admin/tenants
│   Tenant       │   • Tenant record (type=b2b, status=trial)
└────────┬───────┘   • Tenant admin user di-invite
         │
         ▼
┌────────────────┐
│  2. Invite     │  Email + WA undangan
│   Tenant       │  Link aktivasi → set password → login
│   Admin        │
└────────┬───────┘
         │
         ▼
┌────────────────┐
│  3. Tenant     │  Wizard onboarding 5 step:
│   Admin        │   • Upload logo
│   Onboarding   │   • Set primary color
│   Wizard       │   • Tambah departemen
│                │   • Tambah jabatan
│                │   • Invite HR & Manager
└────────┬───────┘
         │
         ▼
┌────────────────┐
│  4. Setup      │  Atur struktur organisasi:
│   Org Struct   │   • Departments → Branches → Positions
│                │   • Position competencies (target skill)
└────────┬───────┘
         │
         ▼
┌────────────────┐
│  5. Import     │  Upload Excel/CSV → preview → confirm
│   Karyawan     │  Auto-invite via email
│   (Bulk)       │
└────────────────┘
```

### Step 1: Create Tenant (Super Admin)

```php
// app/Http/Controllers/Admin/TenantController.php

public function store(StoreTenantRequest $request, OnboardTenantAction $action)
{
    $tenant = DB::transaction(fn () => $action->execute(
        name: $request->name,
        type: $request->type,
        adminEmail: $request->admin_email,
        adminName: $request->admin_name,
        seatQuota: $request->seat_quota,
        contractStart: $request->contract_start_at,
        contractEnd: $request->contract_end_at,
    ));

    return redirect()->route('admin.tenants.show', $tenant)
        ->with('success', 'Tenant berhasil dibuat. Email undangan dikirim ke admin.');
}
```

```php
// app/Actions/OnboardTenantAction.php

final class OnboardTenantAction
{
    public function execute(
        string $name, string $type, string $adminEmail,
        string $adminName, int $seatQuota,
        ?string $contractStart, ?string $contractEnd,
    ): Tenant {
        $tenant = Tenant::create([
            'name'              => $name,
            'slug'              => Str::slug($name) . '-' . Str::random(4),
            'type'              => $type,
            'status'            => 'trial',
            'seat_quota'        => $seatQuota,
            'contract_start_at' => $contractStart,
            'contract_end_at'   => $contractEnd,
        ]);

        // Create admin user
        $user = User::firstOrCreate(
            ['email' => $adminEmail],
            [
                'name'     => $adminName,
                'password' => Hash::make(Str::random(32)),  // temporary
            ]
        );

        // Attach ke tenant
        $tenant->users()->attach($user->id, [
            'role'      => 'tenant_admin',
            'status'    => 'invited',
            'joined_at' => null,
        ]);

        // Assign role via Spatie (with team)
        setPermissionsTeamId($tenant->id);
        $user->assignRole('tenant_admin');

        // Send invitation
        $user->notify(new TenantAdminInvitation($tenant));

        return $tenant;
    }
}
```

### Step 5: Bulk Import Karyawan (F-040)

```php
// app/Http/Controllers/B2B/EmployeeImportController.php

public function preview(PreviewImportRequest $request, EmployeeImporter $importer)
{
    $rows = $importer->preview($request->file('file'));

    return Inertia::render('b2b/employees/import-preview', [
        'rows'   => $rows,
        'errors' => $importer->validationErrors(),
        'fileId' => $importer->cacheFile($request->file('file')),
    ]);
}

public function store(StoreImportRequest $request, EmployeeImporter $importer)
{
    ImportEmployeesJob::dispatch(
        tenantId: app(Tenant::class)->id,
        fileId: $request->file_id,
        actorId: auth()->id(),
    )->onQueue('default');

    return redirect()->route('b2b.employees.index')
        ->with('success', 'Import diproses di background. Anda akan dapat notifikasi setelah selesai.');
}
```

```php
// app/Services/B2B/EmployeeImporter.php

final class EmployeeImporter
{
    private array $errors = [];

    public function preview(UploadedFile $file): array
    {
        $rows = Excel::toArray([], $file)[0] ?? [];
        $header = array_shift($rows);
        
        $expectedColumns = ['name', 'email', 'phone', 'position_code', 'department_code', 'branch_code', 'employee_id', 'hired_at', 'supervisor_email'];

        // Validate header
        foreach ($expectedColumns as $col) {
            if (! in_array($col, $header)) {
                $this->errors[] = "Kolom {$col} tidak ditemukan di file";
            }
        }

        return collect($rows)->map(function ($row, $index) use ($header) {
            $data = array_combine($header, $row);
            return $data + ['_row' => $index + 2, '_valid' => $this->validateRow($data)];
        })->toArray();
    }

    private function validateRow(array $row): bool
    {
        $validator = Validator::make($row, [
            'name'     => 'required|string|max:255',
            'email'    => 'required|email',
            'position_code' => 'required|exists:positions,code',
        ]);

        if ($validator->fails()) {
            $this->errors[] = $validator->errors()->toArray();
            return false;
        }
        return true;
    }

    public function cacheFile(UploadedFile $file): string
    {
        $id = Str::ulid()->toBase32();
        $file->storeAs("imports/{$id}", "employees.xlsx", 'local');
        return $id;
    }
}
```

```php
// app/Jobs/ImportEmployeesJob.php

final class ImportEmployeesJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 1;
    public int $timeout = 600;

    public function __construct(
        public int $tenantId,
        public string $fileId,
        public int $actorId,
    ) {}

    public function handle(): void
    {
        $tenant = Tenant::findOrFail($this->tenantId);
        $path = "imports/{$this->fileId}/employees.xlsx";
        $rows = Excel::toArray([], Storage::disk('local')->path($path))[0];
        $header = array_shift($rows);

        $created = 0;
        $skipped = 0;
        $errors = [];

        foreach (array_chunk($rows, 100) as $chunk) {
            DB::transaction(function () use ($chunk, $header, $tenant, &$created, &$skipped, &$errors) {
                foreach ($chunk as $row) {
                    $data = array_combine($header, $row);

                    try {
                        // Find or create user
                        $user = User::firstOrCreate(
                            ['email' => $data['email']],
                            [
                                'name'     => $data['name'],
                                'phone'    => $data['phone'] ?? null,
                                'password' => Hash::make(Str::random(32)),
                            ]
                        );

                        // Attach to tenant
                        $tenant->users()->syncWithoutDetaching([
                            $user->id => ['role' => 'peserta', 'status' => 'invited'],
                        ]);

                        // Create/update employee
                        $position = Position::where('tenant_id', $tenant->id)
                            ->where('code', $data['position_code'])
                            ->first();

                        $department = Department::where('tenant_id', $tenant->id)
                            ->where('code', $data['department_code'] ?? null)
                            ->first();

                        $branch = Branch::where('tenant_id', $tenant->id)
                            ->where('code', $data['branch_code'] ?? null)
                            ->first();

                        Employee::updateOrCreate(
                            ['tenant_id' => $tenant->id, 'user_id' => $user->id],
                            [
                                'position_id'   => $position?->id,
                                'department_id' => $department?->id,
                                'branch_id'     => $branch?->id,
                                'employee_id'   => $data['employee_id'] ?? null,
                                'hired_at'      => $data['hired_at'] ?? null,
                                'status'        => 'active',
                            ]
                        );

                        // Send invitation
                        $user->notify(new EmployeeInvitation($tenant));

                        $created++;
                    } catch (\Throwable $e) {
                        $skipped++;
                        $errors[] = ['row' => $data, 'error' => $e->getMessage()];
                    }
                }
            });
        }

        // Notify actor
        User::find($this->actorId)?->notify(new EmployeeImportFinished($created, $skipped, $errors));

        // Cleanup
        Storage::disk('local')->deleteDirectory("imports/{$this->fileId}");
    }
}
```

## Flow 2: HR Assign Training

```
┌─────────────────┐
│  1. HR Pilih    │  GET /b2b/learning-assignments/create
│   Karyawan      │  Filter: department, position, branch
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  2. Pilih       │  Multi-select course / learning path
│   Course /      │
│   Learning Path │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  3. Set         │  • Mandatory or optional
│   Parameter     │  • Due date
│                 │  • Send notification (WA + email)
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  4. Confirm     │  Preview: berapa karyawan, berapa course
│                 │  Estimated total assignment
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  5. Bulk        │  POST /b2b/learning-assignments
│   Assign        │   • Loop per karyawan per course
│                 │   • Insert ke learning_assignments
│                 │   • Auto-enroll ke courses
│                 │   • Dispatch notification
└─────────────────┘
```

### Bulk Assign Controller

```php
// app/Http/Controllers/B2B/LearningAssignmentController.php

public function store(BulkAssignTrainingRequest $request, BulkAssignTrainingAction $action)
{
    $result = $action->execute(
        tenantId: app(Tenant::class)->id,
        userIds: $request->user_ids,
        assignables: $request->assignables, // [['type' => 'Course', 'id' => 12], ...]
        isMandatory: $request->is_mandatory,
        dueAt: $request->due_at,
        actorId: auth()->id(),
    );

    return redirect()->route('b2b.learning-assignments.index')
        ->with('success', "Berhasil assign {$result['created']} training ke {$result['users']} karyawan.");
}
```

```php
// app/Actions/BulkAssignTrainingAction.php

final class BulkAssignTrainingAction
{
    public function execute(
        int $tenantId,
        array $userIds,
        array $assignables,
        bool $isMandatory,
        ?string $dueAt,
        int $actorId,
    ): array {
        $created = 0;

        DB::transaction(function () use (
            $tenantId, $userIds, $assignables, $isMandatory, $dueAt, $actorId, &$created
        ) {
            foreach ($userIds as $userId) {
                foreach ($assignables as $item) {
                    $modelClass = match ($item['type']) {
                        'Course'       => Course::class,
                        'LearningPath' => LearningPath::class,
                    };

                    $assignment = LearningAssignment::firstOrCreate(
                        [
                            'tenant_id'        => $tenantId,
                            'user_id'          => $userId,
                            'assignable_type'  => $modelClass,
                            'assignable_id'    => $item['id'],
                        ],
                        [
                            'assigned_by'   => $actorId,
                            'source'        => 'manual',
                            'is_mandatory'  => $isMandatory,
                            'due_at'        => $dueAt,
                            'status'        => 'pending',
                        ]
                    );

                    if ($assignment->wasRecentlyCreated) {
                        // Auto enroll
                        if ($modelClass === Course::class) {
                            Enrollment::firstOrCreate(
                                ['user_id' => $userId, 'course_id' => $item['id']],
                                [
                                    'tenant_id' => $tenantId,
                                    'source'    => 'assigned',
                                    'status'    => 'active',
                                    'started_at' => now(),
                                ]
                            );
                        }

                        // Dispatch notification
                        NotifyTrainingAssignedJob::dispatch($assignment)->onQueue('default');

                        $created++;
                    }
                }
            }
        });

        return [
            'created' => $created,
            'users'   => count($userIds),
        ];
    }
}
```

## Flow 3: Karyawan Belajar & Compliance

```
┌──────────────────┐
│ Karyawan login   │
│ Lihat dashboard  │  → list assignment dengan due date
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ Klik training    │  → langsung masuk learning page
│ assignment       │     (sudah auto-enroll)
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ Belajar          │  (same as B2C flow step 9-13)
│ Quiz & Cert      │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ event(Course     │
│  Completed)      │  → UpdateLearningAssignmentStatus
│  → assignment    │     marks status = completed
│    completed     │  → Update skill matrix
└──────────────────┘
```

### Listener: Update Assignment Status

```php
// app/Listeners/UpdateLearningAssignmentStatusOnCompletion.php

final class UpdateLearningAssignmentStatusOnCompletion
{
    public function handle(CourseCompleted $event): void
    {
        $enrollment = $event->enrollment;

        LearningAssignment::where('user_id', $enrollment->user_id)
            ->where('assignable_type', Course::class)
            ->where('assignable_id', $enrollment->course_id)
            ->update([
                'status'       => 'completed',
                'completed_at' => now(),
            ]);
    }
}
```

## Flow 4: HR Lihat Compliance Report (F-044)

```php
// app/Http/Controllers/B2B/ComplianceReportController.php

public function index(Request $request)
{
    $tenant = app(Tenant::class);

    $assignments = LearningAssignment::query()
        ->where('tenant_id', $tenant->id)
        ->where('is_mandatory', true)
        ->with([
            'user:id,name,email',
            'user.employee.position:id,name',
            'user.employee.department:id,name',
            'user.employee.branch:id,name',
            'assignable',  // morph
        ])
        ->when($request->status, fn ($q, $s) => $q->where('status', $s))
        ->when($request->department, fn ($q, $d) =>
            $q->whereHas('user.employee', fn ($q) => $q->where('department_id', $d)))
        ->when($request->due_within_days, function ($q, $days) {
            $q->whereBetween('due_at', [now(), now()->addDays($days)]);
        })
        ->latest()
        ->paginate(20)
        ->withQueryString();

    $summary = LearningAssignment::query()
        ->where('tenant_id', $tenant->id)
        ->where('is_mandatory', true)
        ->selectRaw('status, COUNT(*) as count')
        ->groupBy('status')
        ->pluck('count', 'status');

    return Inertia::render('b2b/compliance/index', [
        'assignments' => LearningAssignmentResource::collection($assignments),
        'summary'     => $summary,
        'filters'     => $request->only(['status', 'department', 'due_within_days']),
    ]);
}

public function export(Request $request)
{
    return Excel::download(
        new ComplianceReportExport($request->all()),
        sprintf('compliance-report-%s.xlsx', now()->format('Y-m-d'))
    );
}
```

## Flow 5: Mandatory Training Reminder

Scheduled job kirim reminder berdasarkan jarak ke `due_at`:

```php
// app/Console/Commands/SendComplianceReminders.php

class SendComplianceReminders extends Command
{
    protected $signature = 'compliance:send-reminders';

    public function handle(): int
    {
        // 7 hari sebelum due
        $this->remind(daysBeforeDue: 7);
        // 3 hari sebelum due
        $this->remind(daysBeforeDue: 3);
        // 1 hari sebelum due
        $this->remind(daysBeforeDue: 1);
        // Hari H
        $this->remind(daysBeforeDue: 0);
        // Overdue → mark status + notif supervisor
        $this->markOverdue();

        return self::SUCCESS;
    }

    private function remind(int $daysBeforeDue): void
    {
        LearningAssignment::query()
            ->where('is_mandatory', true)
            ->whereIn('status', ['pending', 'in_progress'])
            ->whereDate('due_at', now()->addDays($daysBeforeDue)->toDateString())
            ->with('user:id,name,email,phone')
            ->chunkById(100, function ($assignments) use ($daysBeforeDue) {
                foreach ($assignments as $assignment) {
                    $assignment->user->notify(
                        new TrainingDueReminder($assignment, $daysBeforeDue)
                    );
                }
            });
    }

    private function markOverdue(): void
    {
        LearningAssignment::query()
            ->whereIn('status', ['pending', 'in_progress'])
            ->whereDate('due_at', '<', now()->toDateString())
            ->update(['status' => 'overdue']);
    }
}
```

```php
// routes/console.php
Schedule::command('compliance:send-reminders')->dailyAt('07:00');
```

## Tenant Dashboard (F-037)

```php
// app/Http/Controllers/B2B/DashboardController.php

public function index()
{
    $tenant = app(Tenant::class);

    $stats = Cache::remember("tenant.{$tenant->id}.dashboard", 300, function () use ($tenant) {
        return [
            'total_employees'   => Employee::where('tenant_id', $tenant->id)->where('status', 'active')->count(),
            'seat_used'         => User::whereHas('tenants', fn ($q) => $q->where('tenant_id', $tenant->id))->count(),
            'seat_quota'        => $tenant->seat_quota,
            'active_trainings'  => LearningAssignment::where('tenant_id', $tenant->id)
                                    ->whereIn('status', ['pending', 'in_progress'])
                                    ->count(),
            'completed_30d'     => LearningAssignment::where('tenant_id', $tenant->id)
                                    ->where('status', 'completed')
                                    ->where('completed_at', '>=', now()->subDays(30))
                                    ->count(),
            'overdue'           => LearningAssignment::where('tenant_id', $tenant->id)
                                    ->where('status', 'overdue')
                                    ->count(),
            'completion_rate'   => $this->calculateCompletionRate($tenant),
            'compliance_rate'   => $this->calculateComplianceRate($tenant),
        ];
    });

    $recentCompletions = LearningAssignment::where('tenant_id', $tenant->id)
        ->where('status', 'completed')
        ->with(['user:id,name,avatar_url', 'assignable'])
        ->latest('completed_at')
        ->limit(10)
        ->get();

    return Inertia::render('b2b/dashboard/index', [
        'stats'             => $stats,
        'recentCompletions' => $recentCompletions,
    ]);
}
```

## Seat Management (F-048)

Saat add karyawan baru, cek quota:

```php
// app/Http/Requests/B2B/StoreEmployeeRequest.php

public function authorize(): bool
{
    $tenant = app(Tenant::class);
    
    $currentSeatUsed = User::whereHas('tenants', fn ($q) =>
        $q->where('tenant_id', $tenant->id)->where('tenant_user.status', 'active')
    )->count();

    if ($currentSeatUsed >= $tenant->seat_quota) {
        $this->failedAuthorization();
    }

    return true;
}
```

## B2B Invoice (F-047)

Karena Pakasir tidak support invoice B2B besar, B2B kontrak pakai jalur manual:

```php
Schema::create('b2b_invoices', function (Blueprint $table) {
    $table->id();
    $table->foreignId('tenant_id')->constrained()->cascadeOnDelete();
    $table->string('invoice_number')->unique();          // INV-T{id}-{year}-{seq}
    $table->date('issued_at');
    $table->date('due_at');
    $table->json('line_items');                          // {description, qty, unit_price, subtotal}
    $table->unsignedBigInteger('subtotal');
    $table->unsignedBigInteger('tax')->default(0);
    $table->unsignedBigInteger('total');
    $table->string('status')->default('issued');         // issued, paid, overdue, cancelled
    $table->string('payment_proof_url')->nullable();
    $table->date('paid_at')->nullable();
    $table->text('notes')->nullable();
    $table->timestamps();
});
```

Workflow:
1. Sales/Finance internal generate invoice di Super Admin panel
2. PDF auto-generate (template invoice)
3. Email ke billing contact tenant
4. Tenant transfer manual → upload bukti
5. Finance verifikasi → status `paid`
6. Status `paid` → renew kontrak / extend `contract_end_at` + `seat_quota`

## Frontend Pages Structure

```
resources/js/pages/b2b/
├── dashboard/
│   └── index.tsx                   # F-037
├── employees/
│   ├── index.tsx                   # F-038 list
│   ├── create.tsx                  # F-038 create
│   ├── edit.tsx                    # F-038 edit
│   ├── show.tsx                    # F-038 detail + progress
│   ├── import.tsx                  # F-040 upload
│   └── import-preview.tsx          # F-040 preview before commit
├── departments/
│   ├── index.tsx                   # F-039
│   ├── create.tsx
│   └── edit.tsx
├── positions/
│   ├── index.tsx                   # F-039
│   ├── create.tsx                  # + tab assign competencies (F-057)
│   └── edit.tsx
├── branches/
│   ├── index.tsx                   # F-045
│   ├── create.tsx
│   └── edit.tsx
├── learning-assignments/
│   ├── index.tsx                   # F-042 list semua assignment
│   ├── create.tsx                  # F-042 bulk assign wizard
│   └── show.tsx
├── compliance/
│   └── index.tsx                   # F-044 compliance report
├── branding/
│   └── edit.tsx                    # F-046
└── settings/
    ├── general.tsx
    ├── seats.tsx                   # F-048
    └── invoices.tsx                # F-047
```
