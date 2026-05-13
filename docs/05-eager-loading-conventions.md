# 05 — Eager Loading Conventions

> **Wajib dibaca dan diikuti di SETIAP controller dan setiap query.** N+1 adalah bug paling umum di Laravel app dan paling mahal di production.

## Aturan Wajib

1. **`Model::preventLazyLoading()` aktif di non-production.** Setiap lazy load akan throw exception. Tidak ada toleransi.
2. **Semua query dengan relasi yang dipakai di view wajib `with()` eksplisit.**
3. **Gunakan select kolom spesifik di `with()` untuk relasi.** Hemat memory + bandwidth.
4. **Pakai `withCount`, `withSum`, `withAvg`, `withExists` untuk aggregate.** Jangan loop di PHP.
5. **Resource pakai `loadMissing()` (bukan `load()`) untuk safety.**
6. **Jangan pakai `$with` static di Model untuk relasi besar.** Hanya untuk relasi yang **99% selalu** dipakai.

## Setup `preventLazyLoading`

```php
// app/Providers/AppServiceProvider.php
use Illuminate\Database\Eloquent\Model;

public function boot(): void
{
    Model::shouldBeStrict(! app()->isProduction());
    // shorthand untuk:
    //   Model::preventLazyLoading(! app()->isProduction());
    //   Model::preventSilentlyDiscardingAttributes(! app()->isProduction());
    //   Model::preventAccessingMissingAttributes(! app()->isProduction());
}
```

Di production, lazy loading **tidak** throw (supaya tidak crash kalau ada slip), tapi tetap di-log via N+1 detector kalau pakai package seperti Laravel Debugbar atau Telescope.

## Pattern A — Index Controller (List Page)

**Contoh: Daftar courses di B2C marketplace**

```php
public function index(Request $request)
{
    $courses = Course::query()
        // 1. Select hanya kolom yang dipakai di list view
        ->select([
            'id', 'category_id', 'instructor_id', 'title', 'slug',
            'cover_url', 'level', 'price', 'discount_price',
            'status', 'published_at', 'created_at',
        ])
        // 2. Eager load relasi dengan select kolom spesifik
        ->with([
            'category:id,name,slug',
            'instructor:id,name,avatar_url',
        ])
        // 3. Aggregate pakai withCount / withAvg, bukan loop di PHP
        ->withCount(['enrollments', 'reviews'])
        ->withAvg('reviews', 'rating')
        // 4. withExists untuk cek user-specific state
        ->when(auth()->check(), function ($q) {
            $q->withExists([
                'enrollments as is_enrolled' => fn ($q) =>
                    $q->where('user_id', auth()->id())
            ]);
        })
        // 5. Filter via when()
        ->when($request->search, fn ($q, $s) =>
            $q->where('title', 'ilike', "%{$s}%"))
        ->when($request->category, fn ($q, $c) =>
            $q->where('category_id', $c))
        ->where('status', 'published')
        ->latest('published_at')
        ->paginate(12)
        ->withQueryString();

    return Inertia::render('b2c/courses/index', [
        'courses' => CourseResource::collection($courses),
        'filters' => $request->only(['search', 'category']),
    ]);
}
```

## Pattern B — Show Controller (Detail Page)

```php
public function show(Course $course)
{
    // Course di-resolve via route model binding (single query)
    
    // Load semua relasi yang dipakai di detail page
    $course->load([
        'category:id,name,slug',
        'instructor:id,name,avatar_url,bio',
        'modules' => fn ($q) => $q->orderBy('order'),
        'modules.lessons' => fn ($q) => $q->orderBy('order')->select([
            'id', 'module_id', 'title', 'type', 'duration_minutes', 'is_free_preview', 'order',
        ]),
        'competencies:id,name,code',
        'reviews' => fn ($q) => $q->with('user:id,name,avatar_url')
            ->where('is_public', true)
            ->latest()
            ->limit(10),
    ]);

    $course->loadCount('enrollments');
    $course->loadAvg('reviews', 'rating');

    // Cek state user sekali
    $isEnrolled = false;
    $enrollment = null;
    if (auth()->check()) {
        $enrollment = Enrollment::query()
            ->where('user_id', auth()->id())
            ->where('course_id', $course->id)
            ->with('lessonProgress:id,enrollment_id,lesson_id,status')
            ->first();
        $isEnrolled = $enrollment !== null;
    }

    return Inertia::render('b2c/courses/show', [
        'course'      => CourseDetailResource::make($course),
        'isEnrolled'  => $isEnrolled,
        'enrollment'  => $enrollment ? EnrollmentResource::make($enrollment) : null,
    ]);
}
```

## Pattern C — Nested Eager Load

Untuk relasi bersarang, pakai dot notation:

```php
// Salah: lazy load di Resource
$ojt->submission->checklists->each(...)  // N+1!

// Benar: eager load full chain
OjtSubmission::query()
    ->with([
        'user:id,name',
        'supervisor:id,name',
        'ojtAssignment:id,title,duration_days',
        'ojtAssignment.checklists' => fn ($q) => $q->orderBy('order'),
        'checklistItems.ojtChecklist:id,title,weight',
        'evidences:id,ojt_submission_id,type,file_url,description',
        'comments' => fn ($q) => $q->with('user:id,name,avatar_url')->latest(),
    ])
    ->find($id);
```

## Pattern D — Morph Relations

Untuk polymorphic relations, pakai `morphWith`:

```php
$payments = Payment::query()
    ->select(['id', 'order_id', 'gateway', 'amount', 'status', 'created_at'])
    ->with([
        'order:id,user_id,order_number,type',
        'order.user:id,name,email',
        'order.items' => fn ($q) => $q->morphWith([
            Course::class           => ['instructor:id,name'],
            SubscriptionPlan::class => [],
        ]),
    ])
    ->paginate(15);
```

## Pattern E — Aggregate Selection (Hemat Memory)

Kalau hanya butuh angka, jangan load full relations:

```php
// Bad: load semua enrollments cuma untuk count
$user->load('enrollments');
$count = $user->enrollments->count();  // load N rows ke memory!

// Good: pakai withCount, hanya angka
$user->loadCount('enrollments');
$count = $user->enrollments_count;     // 1 query agregat
```

```php
// Dashboard HR — count multiple status sekaligus
$tenant->loadCount([
    'enrollments',
    'enrollments as active_enrollments_count' => fn ($q) => $q->where('status', 'active'),
    'enrollments as completed_enrollments_count' => fn ($q) => $q->where('status', 'completed'),
    'enrollments as overdue_enrollments_count' => fn ($q) => $q->where('status', 'overdue'),
]);
```

## Pattern F — Resource dengan `loadMissing`

`loadMissing` hanya load kalau belum di-load. Aman untuk Resource yang dipakai di banyak tempat:

```php
// app/Http/Resources/CourseResource.php
class CourseResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        // Jangan pakai $this->load() di sini — pakai loadMissing
        $this->resource->loadMissing([
            'category:id,name,slug',
            'instructor:id,name,avatar_url',
        ]);

        return [
            'id'              => $this->id,
            'title'           => $this->title,
            'slug'            => $this->slug,
            'cover_url'       => $this->cover_url,
            'price'           => $this->price,
            'discount_price'  => $this->discount_price,
            'level'           => $this->level,
            
            'category'        => $this->whenLoaded('category', fn () => [
                'id'   => $this->category->id,
                'name' => $this->category->name,
                'slug' => $this->category->slug,
            ]),
            
            'instructor'      => $this->whenLoaded('instructor', fn () => [
                'id'         => $this->instructor->id,
                'name'       => $this->instructor->name,
                'avatar_url' => $this->instructor->avatar_url,
            ]),
            
            'enrollments_count' => $this->whenCounted('enrollments'),
            'reviews_count'     => $this->whenCounted('reviews'),
            'rating'            => $this->whenAggregated('reviews', 'rating', 'avg'),
            'is_enrolled'       => $this->whenExists('enrollments', 'is_enrolled'),
        ];
    }
}
```

## Pattern G — Default `$with` (Hati-hati)

Hanya untuk relasi yang **selalu** dipakai. Jangan abuse — kalau kebanyakan, query jadi gemuk untuk semua use case.

```php
// app/Models/Enrollment.php
class Enrollment extends Model
{
    // OK: user dan course selalu dipakai di hampir semua tempat enrollment ditampilkan
    protected $with = [];   // kosongkan default, eager load eksplisit di controller
    
    // ... relations
}
```

**Recommendation:** Default `$with` kosong, eager load eksplisit. Lebih verbose tapi predictable.

## Pattern H — Conditional Eager Load

```php
$query = Course::query();

if ($request->boolean('with_modules')) {
    $query->with('modules.lessons');
}

if ($request->boolean('with_reviews')) {
    $query->with('reviews.user:id,name')->withAvg('reviews', 'rating');
}

$courses = $query->paginate();
```

## Pattern I — Chunk untuk Bulk Operations

Untuk update banyak record, jangan load semua ke memory:

```php
// Bad
Enrollment::where('status', 'active')->get()->each(function ($e) {
    $e->update(['status' => 'expired']);
});

// Good
Enrollment::where('status', 'active')
    ->where('expires_at', '<', now())
    ->chunkById(500, function ($enrollments) {
        foreach ($enrollments as $enrollment) {
            // proses
        }
    });

// Even better untuk update massal sederhana
Enrollment::where('status', 'active')
    ->where('expires_at', '<', now())
    ->update(['status' => 'expired']);
```

## Pattern J — Lazy Collection untuk Stream Besar

Untuk export, report yang ribuan rows:

```php
foreach (Enrollment::with('user', 'course')->lazy() as $enrollment) {
    // satu-satu, hemat memory
    yield [
        $enrollment->user->name,
        $enrollment->course->title,
        $enrollment->progress_percent,
    ];
}
```

## Checklist Sebelum Commit

Untuk setiap controller method yang return list/show, jawab:

- [ ] Apakah saya `select()` hanya kolom yang dipakai di view?
- [ ] Apakah semua relasi yang dipakai di view sudah `with()`?
- [ ] Apakah saya pakai `withCount` / `withAvg` untuk angka, bukan loop?
- [ ] Apakah nested relations pakai dot notation (`a.b.c`)?
- [ ] Apakah morph relations pakai `morphWith`?
- [ ] Apakah Resource pakai `whenLoaded`, `whenCounted`?
- [ ] Apakah saya jalankan test di local dengan `preventLazyLoading()` aktif?

## Cara Cek N+1 Saat Develop

### 1. Laravel Debugbar (recommended dev)

```bash
composer require barryvdh/laravel-debugbar --dev
```

Buka di browser, lihat query count + duplicate query warning.

### 2. Manual: log query count

```php
DB::enableQueryLog();
// ... your code
dd(count(DB::getQueryLog()));
```

### 3. Pakai N+1 detector (alternatif)

```bash
composer require beyondcode/laravel-query-detector --dev
```

Auto-warning di response kalau detect N+1.

## Anti-pattern (JANGAN dilakukan)

```php
// ❌ Lazy load di Blade/Inertia component
@foreach($courses as $course)
    {{ $course->category->name }}  // N+1 — 1 query per course
@endforeach

// ❌ Load full model cuma untuk satu kolom
$user = User::find($id);
$name = $user->name;
// Lebih baik:
$name = User::where('id', $id)->value('name');

// ❌ Pakai Collection::map untuk yang harusnya di DB
$courses = Course::all()->map(fn ($c) => $c->reviews->avg('rating'));
// Harusnya:
$courses = Course::withAvg('reviews', 'rating')->get();

// ❌ Get all baru filter di PHP
$activeCourses = Course::all()->where('status', 'published');
// Harusnya:
$activeCourses = Course::where('status', 'published')->get();

// ❌ Count() di Collection
$count = $user->enrollments->count();  // load semua row dulu
// Harusnya:
$count = $user->enrollments()->count();  // SELECT COUNT(*)
// Atau:
$user->loadCount('enrollments');
```
