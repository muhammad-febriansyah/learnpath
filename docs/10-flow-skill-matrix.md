# 10 — Flow Skill Matrix Engine (KILLER FEATURE)

> Skill Matrix Engine adalah pembeda utama LearnPath dari LMS lain. Setiap aktivitas belajar (course completion, assessment, sertifikat, OJT) **otomatis** dikonversi menjadi level kompetensi aktual karyawan. Gap dengan target jabatan langsung kelihatan.

## Konsep Dasar

### Empat Konsep Inti

1. **Competency** — kemampuan yang bisa diukur (misal: "Selling Skill", "SQL Query", "Customer Handling")
2. **Position Competency Target** — level yang diharapkan untuk suatu jabatan (Account Officer butuh "Selling Skill" level 4)
3. **Course Competency Mapping** — course menghasilkan/meningkatkan kompetensi apa
4. **User Competency** — level aktual user, di-source dari banyak event

### Level Skala

Default 1-5:
- **1 Awareness** — kenal istilah
- **2 Basic** — bisa pakai dengan bimbingan
- **3 Intermediate** — bisa pakai mandiri
- **4 Proficient** — bisa optimize & solve problem
- **5 Expert** — bisa mentor & inovasi

Bisa disesuaikan per tenant via `level_definitions` JSON.

### Skill Matrix sebagai Output

Hasil akhir yang dilihat HR/Manager adalah **matrix tabel**:
- Baris: karyawan
- Kolom: kompetensi
- Cell: level aktual + indicator gap (warna)

```
                    | Selling | SQL  | Service | Compliance |
Andi (AO)          |  4/4 ✅ | 2/3⚠️ | 3/4⚠️   | 5/5 ✅     |
Budi (AO)          |  3/4⚠️ | 1/3⚠️ | 4/4 ✅  | 4/5 ⚠️     |
Citra (Manager)    |  5/5 ✅ | 4/4 ✅| 5/5 ✅  | 5/5 ✅     |
```

## Fitur Skill Matrix (F-056 sampai F-063)

| ID | Fitur | Esensi |
|----|-------|--------|
| F-056 | Competency Master | CRUD kompetensi global & per tenant |
| F-057 | Position Competency | Mapping target per jabatan |
| F-058 | Course Competency | Mapping course → kompetensi |
| F-059 | Skill Matrix View | Matrix viewer + filter |
| F-060 | User Competency Profile | Dashboard per user |
| F-061 | Gap Analysis | Hitung gap target vs aktual |
| F-062 | Training Recommendation | Rekomen course untuk tutup gap |
| F-063 | Expiry Tracking | Beberapa skill perlu refresh |

## Flow End-to-End

```
┌─────────────────────────────────────────────────────────┐
│ FASE 1: SETUP (One-time / Periodic)                     │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ┌──────────────┐   ┌──────────────┐   ┌────────────┐  │
│  │ 1. Define    │ → │ 2. Set       │ → │ 3. Map     │  │
│  │   Competency │   │   Position   │   │   Course → │  │
│  │   Master     │   │   Target     │   │   Compete  │  │
│  └──────────────┘   └──────────────┘   └────────────┘  │
│                                                          │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│ FASE 2: AUTOMATIC UPDATES (Setiap event learning)        │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  CourseCompleted    OjtApproved    CertificateIssued    │
│         │               │               │               │
│         └───────────────┴───────────────┘               │
│                        │                                │
│                        ▼                                │
│             ┌─────────────────────┐                     │
│             │  Insert ke          │                     │
│             │  user_competencies  │                     │
│             │  (one row / event)  │                     │
│             └──────────┬──────────┘                     │
│                        │                                │
│                        ▼                                │
│             ┌─────────────────────┐                     │
│             │  Recalculate        │                     │
│             │  user_competency_   │                     │
│             │  profiles           │                     │
│             │  (materialized)     │                     │
│             └──────────┬──────────┘                     │
│                        │                                │
│                        ▼                                │
│             ┌─────────────────────┐                     │
│             │  Check Gap Closed?  │                     │
│             │  → emit             │                     │
│             │   SkillGapClosed    │                     │
│             │   OR notif gap baru │                     │
│             └─────────────────────┘                     │
│                                                          │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│ FASE 3: USAGE (HR / Manager / User)                     │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ┌──────────────┐   ┌──────────────┐   ┌────────────┐  │
│  │ View Skill   │   │ View Gap     │   │ Generate   │  │
│  │ Matrix       │   │ per User /   │   │ Training   │  │
│  │              │   │ Department   │   │ Recommend  │  │
│  └──────────────┘   └──────────────┘   └────────────┘  │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

## Fase 1: Setup

### Step 1: Define Competency Master (F-056)

```php
// app/Http/Controllers/B2B/CompetencyController.php

public function store(StoreCompetencyRequest $request)
{
    $competency = Competency::create([
        'tenant_id'          => app(Tenant::class)->id,
        'parent_id'          => $request->parent_id,
        'name'               => $request->name,
        'code'               => $request->code,
        'category'           => $request->category,  // technical, behavioral, leadership
        'description'        => $request->description,
        'max_level'          => $request->max_level ?? 5,
        'level_definitions'  => $request->level_definitions ?? [
            1 => 'Awareness',
            2 => 'Basic',
            3 => 'Intermediate',
            4 => 'Proficient',
            5 => 'Expert',
        ],
    ]);

    return redirect()->route('b2b.competencies.index')
        ->with('success', 'Kompetensi berhasil dibuat.');
}
```

Contoh competency master untuk perusahaan finance:

```
- Selling Skill (technical)
  ├─ Product Knowledge
  ├─ Negotiation
  └─ Closing
- Risk Analysis (technical)
- Customer Service (behavioral)
- Compliance Knowledge (technical)
- Leadership (leadership)
  ├─ Team Management
  └─ Strategic Thinking
```

### Step 2: Set Position Target (F-057)

```php
// app/Http/Controllers/B2B/PositionCompetencyController.php

public function update(UpdatePositionCompetenciesRequest $request, Position $position)
{
    DB::transaction(function () use ($request, $position) {
        $position->competencies()->detach();

        foreach ($request->competencies as $item) {
            $position->competencies()->attach($item['competency_id'], [
                'target_level' => $item['target_level'],
                'is_mandatory' => $item['is_mandatory'] ?? true,
            ]);
        }
    });

    // Recalculate gap for all employees in this position
    RecalculateGapForPositionJob::dispatch($position->id)->onQueue('low');

    return back()->with('success', 'Target kompetensi jabatan tersimpan.');
}
```

Contoh: Account Officer (Position)
```
Selling Skill         → target 4
Product Knowledge     → target 4
Risk Analysis         → target 3
Customer Service      → target 4
Compliance Knowledge  → target 5
```

### Step 3: Map Course → Competency (F-058)

```php
// app/Http/Controllers/CourseCompetencyController.php

public function update(UpdateCourseCompetenciesRequest $request, Course $course)
{
    DB::transaction(function () use ($request, $course) {
        $course->competencies()->detach();

        foreach ($request->competencies as $item) {
            $course->competencies()->attach($item['competency_id'], [
                'weight'             => $item['weight'] ?? 100,
                'target_level_after' => $item['target_level_after'] ?? 2,
            ]);
        }
    });

    return back()->with('success', 'Mapping kompetensi tersimpan.');
}
```

Contoh course "Dasar Selling untuk AO":
```
Selling Skill         → target_level_after 2, weight 100
Product Knowledge     → target_level_after 2, weight 80
```

Course "Mastery Selling":
```
Selling Skill         → target_level_after 4, weight 100
Negotiation           → target_level_after 3, weight 90
Closing               → target_level_after 4, weight 90
```

## Fase 2: Automatic Updates

### Listener: CourseCompleted → Update Skill Matrix

```php
// app/Listeners/UpdateSkillMatrixOnCourseCompletion.php

final class UpdateSkillMatrixOnCourseCompletion
{
    public function __construct(private readonly CompetencyCalculator $calculator) {}

    public function handle(CourseCompleted $event): void
    {
        $enrollment = $event->enrollment;
        $enrollment->loadMissing('course.competencies', 'finalQuizAttempt');

        $finalScore = $enrollment->finalQuizAttempt?->score
            ?? $enrollment->progress_percent;

        foreach ($enrollment->course->competencies as $competency) {
            $pivot = $competency->pivot;
            $weight = $pivot->weight / 100;
            $targetLevelAfter = $pivot->target_level_after ?? 1;

            // Konversi: kalau score >= passing_grade (default 70), award level
            $achievedLevel = $finalScore >= 70
                ? $targetLevelAfter
                : max(1, $targetLevelAfter - 1);

            UserCompetency::create([
                'tenant_id'        => $enrollment->tenant_id,
                'user_id'          => $enrollment->user_id,
                'competency_id'    => $competency->id,
                'actual_level'     => $achievedLevel,
                'source'           => 'course',
                'sourceable_type'  => Enrollment::class,
                'sourceable_id'    => $enrollment->id,
                'score'            => $finalScore,
                'achieved_at'      => $enrollment->completed_at,
                'expires_at'       => null,
            ]);

            $this->calculator->recalculateProfile(
                $enrollment->user_id,
                $competency->id,
            );
        }
    }
}
```

### Service: CompetencyCalculator

```php
// app/Services/SkillMatrix/CompetencyCalculator.php

namespace App\Services\SkillMatrix;

use App\Models\Employee;
use App\Models\UserCompetency;
use App\Models\UserCompetencyProfile;
use Illuminate\Support\Facades\DB;

final class CompetencyCalculator
{
    /**
     * Hitung dan simpan profile aktual user untuk satu kompetensi.
     * Diambil dari MAX level dari semua sources yang masih valid.
     */
    public function recalculateProfile(int $userId, int $competencyId): UserCompetencyProfile
    {
        // Ambil level tertinggi yang masih valid (belum expired)
        $latestValid = UserCompetency::query()
            ->where('user_id', $userId)
            ->where('competency_id', $competencyId)
            ->where(fn ($q) => $q->whereNull('expires_at')->orWhere('expires_at', '>=', now()))
            ->orderByDesc('actual_level')
            ->orderByDesc('achieved_at')
            ->limit(5)
            ->get();

        $currentLevel = $latestValid->max('actual_level') ?? 0;

        // Ambil target dari posisi karyawan (kalau ada)
        $employee = Employee::with('position.competencies')
            ->where('user_id', $userId)
            ->first();

        $targetLevel = null;
        if ($employee && $employee->position) {
            $target = $employee->position->competencies
                ->firstWhere('id', $competencyId);
            $targetLevel = $target?->pivot->target_level;
        }

        $gap = $targetLevel ? ($targetLevel - $currentLevel) : null;

        $profile = UserCompetencyProfile::updateOrCreate(
            ['user_id' => $userId, 'competency_id' => $competencyId],
            [
                'current_level'         => $currentLevel,
                'target_level'          => $targetLevel,
                'gap'                   => $gap,
                'contributing_sources'  => $latestValid->pluck('id')->toArray(),
                'last_calculated_at'    => now(),
            ]
        );

        // Emit event kalau gap ditutup
        if ($gap !== null && $gap <= 0 && $profile->wasChanged('current_level')) {
            event(new \App\Events\SkillGapClosed($userId, $competencyId));
        }

        return $profile;
    }

    /**
     * Recalculate semua kompetensi untuk satu user.
     */
    public function recalculateAllForUser(int $userId): void
    {
        $competencyIds = UserCompetency::where('user_id', $userId)
            ->pluck('competency_id')
            ->unique();

        foreach ($competencyIds as $competencyId) {
            $this->recalculateProfile($userId, $competencyId);
        }
    }
}
```

## Fase 3: Usage

### Skill Matrix Viewer (F-059)

**Page:** `resources/js/pages/b2b/skill-matrix/index.tsx`

```php
// app/Http/Controllers/B2B/SkillMatrixController.php

public function index(Request $request)
{
    $tenant = app(Tenant::class);

    // Filter
    $query = Employee::query()
        ->where('tenant_id', $tenant->id)
        ->where('status', 'active')
        ->with([
            'user:id,name,email,avatar_url',
            'position:id,name',
            'department:id,name',
        ]);

    if ($request->department) $query->where('department_id', $request->department);
    if ($request->position)   $query->where('position_id', $request->position);
    if ($request->search) {
        $query->whereHas('user', fn ($q) => $q->where('name', 'ilike', "%{$request->search}%"));
    }

    $employees = $query->orderBy(
        User::select('name')->whereColumn('users.id', 'employees.user_id')
    )->paginate(20)->withQueryString();

    // Ambil semua competencies yang relevant
    $competencies = Competency::where('tenant_id', $tenant->id)
        ->orderBy('category')
        ->orderBy('name')
        ->get(['id', 'name', 'code', 'category', 'max_level']);

    // Ambil profile (matrix data) dengan eager load
    $userIds = $employees->pluck('user_id');
    $profiles = UserCompetencyProfile::query()
        ->whereIn('user_id', $userIds)
        ->whereIn('competency_id', $competencies->pluck('id'))
        ->get(['user_id', 'competency_id', 'current_level', 'target_level', 'gap']);

    // Pivot ke struktur {user_id: {competency_id: profile}}
    $matrix = $profiles->groupBy('user_id')->map(
        fn ($items) => $items->keyBy('competency_id')
    );

    return Inertia::render('b2b/skill-matrix/index', [
        'employees'    => $employees,
        'competencies' => $competencies,
        'matrix'       => $matrix,
        'filters'      => $request->only(['department', 'position', 'search']),
    ]);
}
```

**Frontend Matrix Component:**

```tsx
// resources/js/components/skill-matrix/matrix-grid.tsx

interface Props {
  employees: Employee[];
  competencies: Competency[];
  matrix: Record<number, Record<number, CompetencyProfile>>;
}

export function MatrixGrid({ employees, competencies, matrix }: Props) {
  return (
    <div className="overflow-auto">
      <table className="border-collapse">
        <thead className="sticky top-0 bg-background">
          <tr>
            <th className="sticky left-0 bg-background border p-2 min-w-[200px]">Karyawan</th>
            {competencies.map(c => (
              <th key={c.id} className="border p-2 min-w-[120px] text-xs">
                <div>{c.name}</div>
                <div className="text-muted-foreground">{c.code}</div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {employees.map(emp => (
            <tr key={emp.id}>
              <td className="sticky left-0 bg-background border p-2">
                <div className="font-medium">{emp.user.name}</div>
                <div className="text-xs text-muted-foreground">{emp.position?.name}</div>
              </td>
              {competencies.map(c => {
                const profile = matrix[emp.user_id]?.[c.id];
                return (
                  <td key={c.id} className="border p-2 text-center">
                    <CompetencyCell profile={profile} maxLevel={c.max_level} />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CompetencyCell({ profile, maxLevel }: { profile?: CompetencyProfile; maxLevel: number }) {
  if (!profile || profile.current_level === 0) {
    return <span className="text-muted-foreground text-xs">—</span>;
  }

  const color = !profile.target_level ? 'gray'
    : profile.gap <= 0 ? 'green'
    : profile.gap === 1 ? 'amber'
    : 'red';

  const colorClasses = {
    green: 'bg-green-100 text-green-700',
    amber: 'bg-amber-100 text-amber-700',
    red:   'bg-red-100 text-red-700',
    gray:  'bg-gray-100 text-gray-700',
  };

  return (
    <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${colorClasses[color]}`}>
      {profile.current_level}{profile.target_level && `/${profile.target_level}`}
    </span>
  );
}
```

### User Competency Profile (F-060)

**Page karyawan lihat skill matriksnya sendiri:**

```php
public function profile(User $user)
{
    $this->authorize('viewSkillProfile', $user);

    $profiles = UserCompetencyProfile::query()
        ->where('user_id', $user->id)
        ->with(['competency:id,name,code,category,description,level_definitions,max_level'])
        ->get()
        ->groupBy('competency.category');

    $recentEvents = UserCompetency::query()
        ->where('user_id', $user->id)
        ->with('competency:id,name')
        ->latest('achieved_at')
        ->limit(20)
        ->get();

    return Inertia::render('b2b/skill-profile/show', [
        'user'         => UserResource::make($user),
        'profiles'     => $profiles,
        'recentEvents' => $recentEvents,
    ]);
}
```

Tampilan: radar chart per kategori + list event riwayat.

### Gap Analysis (F-061)

```php
// app/Services/SkillMatrix/GapAnalyzer.php

namespace App\Services\SkillMatrix;

use App\Models\Employee;
use App\Models\UserCompetencyProfile;

final class GapAnalyzer
{
    /**
     * Hitung gap untuk satu user.
     */
    public function analyzeUser(int $userId): array
    {
        $employee = Employee::with('position.competencies')
            ->where('user_id', $userId)
            ->first();

        if (! $employee || ! $employee->position) {
            return ['gaps' => [], 'total_gap' => 0];
        }

        $profiles = UserCompetencyProfile::where('user_id', $userId)
            ->whereIn('competency_id', $employee->position->competencies->pluck('id'))
            ->with('competency:id,name,code,category')
            ->get()
            ->keyBy('competency_id');

        $gaps = [];
        foreach ($employee->position->competencies as $required) {
            $profile = $profiles->get($required->id);
            $currentLevel = $profile?->current_level ?? 0;
            $targetLevel  = $required->pivot->target_level;
            $gap = $targetLevel - $currentLevel;

            if ($gap > 0) {
                $gaps[] = [
                    'competency_id'   => $required->id,
                    'competency_name' => $required->name,
                    'category'        => $required->category,
                    'current_level'   => $currentLevel,
                    'target_level'    => $targetLevel,
                    'gap'             => $gap,
                    'is_mandatory'    => $required->pivot->is_mandatory,
                ];
            }
        }

        // Sort: mandatory dulu, gap besar dulu
        usort($gaps, fn ($a, $b) =>
            $b['is_mandatory'] <=> $a['is_mandatory']
            ?: $b['gap'] <=> $a['gap']
        );

        return [
            'gaps'      => $gaps,
            'total_gap' => array_sum(array_column($gaps, 'gap')),
        ];
    }

    /**
     * Agregat gap untuk departement / branch / position.
     */
    public function analyzeGroup(string $groupBy, int $groupId): array
    {
        $employees = Employee::query()
            ->where($groupBy, $groupId)
            ->where('status', 'active')
            ->get();

        $aggregated = [];
        foreach ($employees as $employee) {
            $analysis = $this->analyzeUser($employee->user_id);
            foreach ($analysis['gaps'] as $gap) {
                $key = $gap['competency_id'];
                $aggregated[$key] ??= [
                    'competency_id'   => $gap['competency_id'],
                    'competency_name' => $gap['competency_name'],
                    'employees_with_gap' => 0,
                    'total_gap_points'   => 0,
                ];
                $aggregated[$key]['employees_with_gap']++;
                $aggregated[$key]['total_gap_points'] += $gap['gap'];
            }
        }

        usort($aggregated, fn ($a, $b) => $b['total_gap_points'] <=> $a['total_gap_points']);

        return $aggregated;
    }
}
```

### Training Recommendation (F-062)

```php
// app/Services/SkillMatrix/TrainingRecommender.php

namespace App\Services\SkillMatrix;

use App\Models\Course;
use App\Models\Enrollment;

final class TrainingRecommender
{
    public function __construct(private readonly GapAnalyzer $analyzer) {}

    /**
     * Rekomen course yang menutup gap user.
     */
    public function recommendForUser(int $userId, int $limit = 10): array
    {
        $analysis = $this->analyzer->analyzeUser($userId);
        $competencyIds = array_column($analysis['gaps'], 'competency_id');

        if (empty($competencyIds)) {
            return [];
        }

        // Ambil enrollment user yang aktif/completed untuk exclude
        $enrolledCourseIds = Enrollment::where('user_id', $userId)
            ->pluck('course_id');

        // Ambil course yang menutup kompetensi tersebut
        $courses = Course::query()
            ->where('status', 'published')
            ->whereNotIn('id', $enrolledCourseIds)
            ->whereHas('competencies', fn ($q) => $q->whereIn('competency_id', $competencyIds))
            ->with([
                'competencies' => fn ($q) => $q->whereIn('competency_id', $competencyIds),
                'instructor:id,name',
                'category:id,name',
            ])
            ->withCount('enrollments')
            ->withAvg('reviews', 'rating')
            ->get();

        // Score: berapa banyak gap competency yang ditutup × weight
        $scored = $courses->map(function ($course) use ($analysis) {
            $score = 0;
            $closedGaps = [];

            foreach ($course->competencies as $courseCompetency) {
                $matchingGap = collect($analysis['gaps'])
                    ->firstWhere('competency_id', $courseCompetency->id);

                if (! $matchingGap) continue;

                $weight = $courseCompetency->pivot->weight / 100;
                $targetAfter = $courseCompetency->pivot->target_level_after ?? 1;

                // Score: gap × weight × course quality
                $score += $matchingGap['gap'] * $weight * ($course->reviews_avg_rating ?? 3);

                if ($targetAfter >= $matchingGap['target_level']) {
                    $closedGaps[] = $matchingGap['competency_name'];
                }
            }

            $course->setAttribute('recommendation_score', $score);
            $course->setAttribute('closes_gaps', $closedGaps);

            return $course;
        });

        return $scored
            ->sortByDesc('recommendation_score')
            ->take($limit)
            ->values()
            ->toArray();
    }
}
```

**Controller:**
```php
public function recommendations()
{
    $user = auth()->user();
    $recommendations = app(TrainingRecommender::class)->recommendForUser($user->id, 10);

    return Inertia::render('b2b/training-recommendations/index', [
        'recommendations' => $recommendations,
    ]);
}
```

**HR view: recommendation untuk departement**
```php
public function bulkRecommend(Request $request)
{
    $department = Department::findOrFail($request->department_id);

    $employees = Employee::where('department_id', $department->id)
        ->where('status', 'active')
        ->with('user:id,name')
        ->get();

    $allRecommendations = $employees->mapWithKeys(function ($emp) {
        return [
            $emp->user_id => [
                'user' => $emp->user,
                'recommendations' => app(TrainingRecommender::class)->recommendForUser($emp->user_id, 5),
            ],
        ];
    });

    return Inertia::render('b2b/training-recommendations/bulk', [
        'department'      => $department,
        'recommendations' => $allRecommendations,
    ]);
}
```

### Expiry Tracking (F-063)

Beberapa skill perlu refresh (cert kerja yang expire 1-2 tahun). Set `expires_at` di `user_competencies`:

```php
// Saat issue certificate yang ada expiry
UserCompetency::create([
    // ...
    'expires_at' => $certificate->expires_at,
]);
```

Cron untuk notify expiry mendatang:

```php
// app/Console/Commands/NotifyExpiringCompetencies.php

class NotifyExpiringCompetencies extends Command
{
    protected $signature = 'skill-matrix:notify-expiring';

    public function handle(): int
    {
        UserCompetency::query()
            ->whereBetween('expires_at', [now(), now()->addDays(30)])
            ->with('user', 'competency:id,name')
            ->chunkById(100, function ($competencies) {
                foreach ($competencies as $uc) {
                    $uc->user->notify(new CompetencyExpiringSoon($uc));
                    // Notif juga ke HR tenant
                    $hrUsers = User::whereHas('tenants', fn ($q) =>
                        $q->where('tenant_id', $uc->tenant_id)
                    )->role('hr')->get();
                    foreach ($hrUsers as $hr) {
                        $hr->notify(new EmployeeCompetencyExpiringSoon($uc));
                    }
                }
            });

        return self::SUCCESS;
    }
}

// Schedule
Schedule::command('skill-matrix:notify-expiring')->dailyAt('08:00');
```

## Auto Assignment Berdasarkan Gap (Future Feature)

HR bisa set rule: "Kalau gap di competency X > 1, auto-assign course Y":

```php
Schema::create('auto_assignment_rules', function ($table) {
    $table->id();
    $table->foreignId('tenant_id')->constrained()->cascadeOnDelete();
    $table->foreignId('competency_id')->constrained();
    $table->unsignedTinyInteger('trigger_gap');           // gap minimum
    $table->morphs('assignable');                         // Course / LearningPath
    $table->boolean('is_active')->default(true);
    $table->timestamps();
});
```

## Frontend Pages Structure

```
resources/js/pages/b2b/
├── competencies/
│   ├── index.tsx                   # F-056 list
│   ├── create.tsx                  # F-056 create (+ tree view)
│   ├── edit.tsx                    # F-056 edit
│   └── show.tsx
├── position-competencies/
│   └── [position_id]/
│       └── edit.tsx                # F-057 mapping target per posisi
├── course-competencies/
│   └── [course_id]/
│       └── edit.tsx                # F-058 mapping course → competency
├── skill-matrix/
│   ├── index.tsx                   # F-059 matrix viewer (HR/Manager)
│   └── export.tsx
├── skill-profile/
│   ├── index.tsx                   # User lihat profile sendiri
│   └── show.tsx                    # F-060 detail per user (HR view)
├── gap-analysis/
│   ├── index.tsx                   # F-061 list users with gaps
│   └── show.tsx                    # detail gap per user
└── training-recommendations/
    ├── index.tsx                   # F-062 user lihat rekomen sendiri
    └── bulk.tsx                    # HR lihat rekomen per dept
```

## Catatan Performance

- `user_competency_profiles` adalah **materialized view** logical — di-recalc setiap event, bukan di-query JOIN ulang setiap load
- Untuk matrix yang besar (1000+ karyawan), pakai cache + pagination horizontal (kompetensi di-pivot per kategori)
- Export Excel pakai job background untuk skala besar

## Penjelasan untuk User (Tooltip)

Untuk UX, kasih penjelasan setiap level di tooltip:

```tsx
<Tooltip>
  <TooltipTrigger>
    <CompetencyCell ... />
  </TooltipTrigger>
  <TooltipContent>
    <div className="space-y-1">
      <div className="font-semibold">{competency.name}</div>
      <div>Level Aktual: {currentLevel} ({levelDefinitions[currentLevel]})</div>
      <div>Target Jabatan: {targetLevel} ({levelDefinitions[targetLevel]})</div>
      {gap > 0 && (
        <div className="text-amber-600">Gap: {gap} level</div>
      )}
      <div className="text-xs text-muted-foreground">
        Update terakhir: {formatDate(profile.last_calculated_at)}
      </div>
    </div>
  </TooltipContent>
</Tooltip>
```
