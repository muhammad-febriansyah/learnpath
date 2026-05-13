# 07 — Flow B2C Marketplace

> Segmen B2C adalah marketplace publik untuk individu beli course satuan atau berlangganan. Sumber traffic organik + akuisisi user end-consumer.

## Aktor

- **Visitor** — belum login, bisa browse catalog + free preview
- **Peserta** — sudah login & beli course
- **Instructor** — pemilik course (lihat di `11-flow-partner.md`)

## Fitur B2C (F-009 sampai F-019)

| ID | Fitur | Esensi |
|----|-------|--------|
| F-009 | Public Course Catalog | Browse & filter course |
| F-010 | Course Detail Page | Detail + silabus + reviews |
| F-011 | Free Preview Lesson | Cicipi lesson sebelum bayar |
| F-012 | Checkout Course | Beli satuan |
| F-013 | Voucher & Promo | Discount code |
| F-014 | B2C Subscription | Langganan bulanan/tahunan |
| F-015 | My Learning Dashboard | Course aktif + progress |
| F-016 | Rating & Review | Setelah complete |
| F-017 | Referral Program | Reward akuisisi |
| F-018 | Gamification | Badge, streak, points |
| F-019 | Community Discussion | Forum per course |

## Flow Utama: Beli & Belajar

### Flow Diagram

```
┌──────────────┐
│  1. Browse   │  GET /courses
│   Catalog    │  CourseController@index
└──────┬───────┘
       │
       ▼
┌──────────────┐
│  2. Lihat    │  GET /courses/{slug}
│   Detail     │  CourseController@show
└──────┬───────┘
       │
       ├─── (Tidak login) → register/login → balik ke detail
       │
       ▼
┌──────────────┐
│  3. Klik     │  GET /b2c/checkout?course={id}
│   Beli       │  CheckoutController@create
└──────┬───────┘
       │
       ▼
┌──────────────┐
│  4. Pilih    │  POST /b2c/checkout
│   Method +   │  CheckoutController@store
│   Voucher    │   • Create Order (pending)
│              │   • Create Payment via Pakasir
└──────┬───────┘
       │
       ▼
┌──────────────┐
│  5. Bayar    │  GET /b2c/checkout/{order}
│   di Pakasir │  CheckoutController@show
│   (QR/VA)    │   • Display QR or VA number
└──────┬───────┘
       │
       │ User bayar di app bank/e-wallet
       │
       ▼
┌──────────────────────────────────┐
│  6. Pakasir → Webhook            │  POST /webhooks/pakasir
│     POST ke LearnPath            │  PakasirWebhookController
│   • Re-verify ke Pakasir API     │
│   • Update Payment status        │
│   • Dispatch ProcessPaidOrderJob │
└──────┬───────────────────────────┘
       │
       ▼
┌──────────────────────────────────┐
│  7. ProcessPaidOrderJob          │  Queue: critical
│   • Order → paid                 │
│   • event(OrderPaid)             │
│     → EnrollUser listener        │
│     → SendNotification listener  │
└──────┬───────────────────────────┘
       │
       ▼
┌──────────────┐
│  8. Akses    │  GET /b2c/my-learning
│   My         │  MyLearningController@index
│   Learning   │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│  9. Belajar  │  GET /b2c/courses/{course}/lessons/{lesson}
│   per Lesson │  LessonController@show
└──────┬───────┘
       │
       ▼
┌──────────────┐
│  10. Track   │  POST /b2c/lessons/{lesson}/progress
│    Progress  │  LessonProgressController@update
└──────┬───────┘
       │
       ▼
┌──────────────┐
│  11. Final   │  POST /b2c/quizzes/{quiz}/submit
│    Assessment│  QuizAttemptController@submit
└──────┬───────┘
       │
       │ Pass passing_grade
       │
       ▼
┌──────────────────────────────────┐
│  12. Auto Issue Certificate      │
│   • event(CourseCompleted)       │
│     → IssueCertificate listener  │
│     → UpdateSkillMatrix listener │
│     → Notify listener            │
└──────┬───────────────────────────┘
       │
       ▼
┌──────────────┐
│  13. Lihat   │  GET /b2c/certificates/{certificate}
│    & Share   │  CertificateController@show
│    Cert      │
└──────────────┘
```

## Detail Per Step

### Step 1: Public Catalog (F-009)

**Route:**
```php
Route::get('/courses', [CourseController::class, 'index'])->name('courses.index');
```

**Controller:**
```php
public function index(Request $request)
{
    $courses = Course::query()
        ->select(['id', 'category_id', 'instructor_id', 'title', 'slug', 'cover_url', 'level', 'price', 'discount_price', 'language', 'published_at'])
        ->with([
            'category:id,name,slug',
            'instructor:id,name,avatar_url',
        ])
        ->withCount('enrollments')
        ->withAvg('reviews', 'rating')
        ->where('visibility', 'public')
        ->where('status', 'published')
        ->when($request->search, fn ($q, $s) => $q->where('title', 'ilike', "%{$s}%"))
        ->when($request->category, fn ($q, $c) => $q->whereHas('category', fn ($q) => $q->where('slug', $c)))
        ->when($request->level, fn ($q, $l) => $q->where('level', $l))
        ->latest('published_at')
        ->paginate(12)
        ->withQueryString();

    $categories = Category::select(['id', 'name', 'slug'])->orderBy('order')->get();

    return Inertia::render('b2c/courses/index', [
        'courses'    => CourseResource::collection($courses),
        'categories' => $categories,
        'filters'    => $request->only(['search', 'category', 'level']),
    ]);
}
```

**Inertia Page:** `resources/js/pages/b2c/courses/index.tsx`

Komponen utama:
- `<CourseFilters>` — sidebar dengan kategori, level, harga
- `<CourseGrid>` — grid card course
- `<Pagination>`

### Step 2: Course Detail (F-010)

**Route:**
```php
Route::get('/courses/{course:slug}', [CourseController::class, 'show'])->name('courses.show');
```

**Controller:**
```php
public function show(Course $course)
{
    abort_unless($course->status === 'published', 404);

    $course->load([
        'category:id,name,slug',
        'instructor:id,name,avatar_url,bio',
        'modules' => fn ($q) => $q->orderBy('order'),
        'modules.lessons' => fn ($q) => $q->orderBy('order')
            ->select(['id', 'module_id', 'title', 'type', 'duration_minutes', 'is_free_preview', 'order']),
        'reviews' => fn ($q) => $q->with('user:id,name,avatar_url')
            ->where('is_public', true)
            ->latest()
            ->limit(10),
    ]);

    $course->loadCount('enrollments');
    $course->loadAvg('reviews', 'rating');

    $enrollment = null;
    if (auth()->check()) {
        $enrollment = Enrollment::where('user_id', auth()->id())
            ->where('course_id', $course->id)
            ->first();
    }

    return Inertia::render('b2c/courses/show', [
        'course'     => CourseDetailResource::make($course),
        'enrollment' => $enrollment ? EnrollmentResource::make($enrollment) : null,
    ]);
}
```

**Page Components:**
- `<CourseHero>` — cover, title, instructor, rating, price, CTA
- `<CourseSyllabus>` — accordion modules → lessons (lesson dengan `is_free_preview` bisa diklik)
- `<CourseDescription>` — markdown rendered
- `<CourseInstructor>` — instructor bio
- `<CourseReviews>` — list review dengan rating breakdown

### Step 3: Free Preview (F-011)

**Route:**
```php
Route::get('/courses/{course:slug}/preview/{lesson}', [PreviewController::class, 'show']);
```

**Controller:**
```php
public function show(Course $course, Lesson $lesson)
{
    abort_unless($lesson->is_free_preview && $lesson->module->course_id === $course->id, 403);

    return Inertia::render('b2c/courses/preview', [
        'course' => CourseResource::make($course),
        'lesson' => LessonResource::make($lesson),
    ]);
}
```

### Step 4-5: Checkout (F-012, F-013)

Sudah dijelaskan lengkap di `06-payment-pakasir.md`. Highlights:

- `POST /b2c/checkout` create order + payment via Pakasir
- Voucher validation di Form Request
- Redirect ke `/b2c/checkout/{order}` untuk display QR/VA

### Step 6-7: Webhook Processing

Sudah dijelaskan di `06-payment-pakasir.md`.

### Event: `OrderPaid`

```php
<?php
// app/Events/OrderPaid.php

namespace App\Events;

use App\Models\Order;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

final class OrderPaid
{
    use Dispatchable, SerializesModels;

    public function __construct(public readonly Order $order) {}
}
```

### Listener: `EnrollUserOnOrderPaid`

```php
<?php
// app/Listeners/EnrollUserOnOrderPaid.php

namespace App\Listeners;

use App\Events\OrderPaid;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\SubscriptionPlan;

final class EnrollUserOnOrderPaid
{
    public function handle(OrderPaid $event): void
    {
        $order = $event->order;
        $order->loadMissing('items.purchasable');

        foreach ($order->items as $item) {
            match (true) {
                $item->purchasable instanceof Course => $this->enrollCourse($order, $item),
                $item->purchasable instanceof SubscriptionPlan => $this->createSubscription($order, $item),
                default => null,
            };
        }
    }

    private function enrollCourse($order, $item): void
    {
        Enrollment::firstOrCreate(
            [
                'user_id'   => $order->user_id,
                'course_id' => $item->purchasable_id,
            ],
            [
                'tenant_id' => $order->tenant_id,
                'source'    => 'purchase',
                'order_id'  => $order->id,
                'status'    => 'active',
                'started_at' => now(),
            ]
        );
    }

    private function createSubscription($order, $item): void
    {
        $plan = $item->purchasable;
        $periodDays = $plan->billing_period === 'yearly' ? 365 : 30;

        Subscription::create([
            'user_id'             => $order->user_id,
            'subscription_plan_id' => $plan->id,
            'status'              => 'active',
            'starts_at'           => now(),
            'ends_at'             => now()->addDays($periodDays),
            'next_billing_at'     => now()->addDays($periodDays),
            'auto_renew'          => true,
        ]);
    }
}
```

### Step 8: My Learning Dashboard (F-015)

**Route:**
```php
Route::middleware('auth')->prefix('b2c')->group(function () {
    Route::get('/my-learning', [MyLearningController::class, 'index'])->name('b2c.my-learning.index');
});
```

**Controller:**
```php
public function index(Request $request)
{
    $enrollments = Enrollment::query()
        ->where('user_id', auth()->id())
        ->with([
            'course:id,category_id,title,slug,cover_url,duration_minutes',
            'course.category:id,name',
            'course.instructor:id,name',
        ])
        ->withCount(['lessonProgress as completed_lessons_count' => fn ($q) =>
            $q->where('status', 'completed')
        ])
        ->when($request->status, fn ($q, $s) => $q->where('status', $s))
        ->latest('started_at')
        ->paginate(12)
        ->withQueryString();

    return Inertia::render('b2c/my-learning/index', [
        'enrollments' => EnrollmentResource::collection($enrollments),
        'filters'     => $request->only(['status']),
    ]);
}
```

**Page:** Grid card course dengan progress bar.

### Step 9: Belajar per Lesson

**Route:**
```php
Route::middleware('auth')->prefix('b2c')->group(function () {
    Route::get('/courses/{course:slug}/learn', [LearnController::class, 'index'])->name('b2c.learn.index');
    Route::get('/courses/{course:slug}/learn/{lesson}', [LearnController::class, 'show'])->name('b2c.learn.show');
});
```

**Controller:**
```php
public function show(Course $course, Lesson $lesson)
{
    // Authorize: user harus enrolled
    $enrollment = Enrollment::where('user_id', auth()->id())
        ->where('course_id', $course->id)
        ->where('status', 'active')
        ->firstOrFail();

    $lesson->load(['module:id,course_id,title']);
    abort_unless($lesson->module->course_id === $course->id, 404);

    // Eager load semua data yang dibutuhkan player page
    $course->load([
        'modules' => fn ($q) => $q->orderBy('order')->select(['id', 'course_id', 'title', 'order']),
        'modules.lessons' => fn ($q) => $q->orderBy('order')
            ->select(['id', 'module_id', 'title', 'type', 'duration_minutes', 'order']),
    ]);

    // Progress per lesson
    $progressMap = $enrollment->lessonProgress()
        ->pluck('status', 'lesson_id');

    // Update last accessed
    $enrollment->lessonProgress()->updateOrCreate(
        ['lesson_id' => $lesson->id],
        [
            'first_accessed_at' => DB::raw('COALESCE(first_accessed_at, NOW())'),
            'last_accessed_at'  => now(),
            'status' => 'in_progress',
        ]
    );

    return Inertia::render('b2c/learn/show', [
        'course'      => CourseResource::make($course),
        'lesson'      => LessonResource::make($lesson),
        'enrollment'  => EnrollmentResource::make($enrollment),
        'progressMap' => $progressMap,
    ]);
}
```

**Page:**
- Sidebar: list module + lesson (navigable)
- Main: video player / PDF viewer / quiz / assignment form
- Footer: tombol "Lesson Sebelumnya" + "Selesai & Lanjut"

### Step 10: Track Progress

**Route:**
```php
Route::post('/b2c/lessons/{lesson}/progress', [LessonProgressController::class, 'update'])
    ->middleware('auth')
    ->name('b2c.lessons.progress.update');
```

**Controller:**
```php
public function update(UpdateLessonProgressRequest $request, Lesson $lesson)
{
    $enrollment = Enrollment::where('user_id', auth()->id())
        ->whereHas('course.modules.lessons', fn ($q) => $q->where('id', $lesson->id))
        ->firstOrFail();

    $progress = $enrollment->lessonProgress()->updateOrCreate(
        ['lesson_id' => $lesson->id],
        [
            'watched_seconds'  => $request->integer('watched_seconds'),
            'progress_percent' => $request->integer('progress_percent'),
            'status'           => $request->boolean('completed') ? 'completed' : 'in_progress',
            'completed_at'     => $request->boolean('completed') ? now() : null,
            'last_accessed_at' => now(),
        ]
    );

    // Update overall enrollment progress
    app(ProgressTracker::class)->recalculate($enrollment);

    return back();
}
```

### Step 11: Final Assessment

**Controller:**
```php
public function submit(SubmitQuizRequest $request, Quiz $quiz)
{
    $attempt = DB::transaction(function () use ($request, $quiz) {
        $userAttemptCount = QuizAttempt::where('user_id', auth()->id())
            ->where('quiz_id', $quiz->id)
            ->count();

        abort_if($userAttemptCount >= $quiz->max_attempts, 422, 'Maksimal percobaan tercapai.');

        $attempt = QuizAttempt::create([
            'user_id'        => auth()->id(),
            'quiz_id'        => $quiz->id,
            'enrollment_id'  => $request->enrollment_id,
            'attempt_number' => $userAttemptCount + 1,
            'started_at'     => $request->started_at,
            'finished_at'    => now(),
        ]);

        // Score answers
        $questions = $quiz->questions()->get();
        $scored = app(QuizScorer::class)->score($questions, $request->answers);

        $attempt->answers()->createMany($scored['answers']);
        $attempt->update([
            'score'         => $scored['score'],
            'total_points'  => $scored['total_points'],
            'passed'        => $scored['percent'] >= $quiz->passing_grade,
        ]);

        return $attempt;
    });

    // Kalau ini final assessment dan passed → trigger course completion check
    if ($quiz->type === 'final_assessment' && $attempt->passed) {
        app(CourseCompletionChecker::class)->check($attempt->enrollment);
    }

    return redirect()->route('b2c.learn.show', [
        'course' => $quiz->course->slug,
        'lesson' => $quiz->lesson_id,
    ])->with('success', $attempt->passed
        ? 'Selamat! Anda lulus ujian akhir.'
        : 'Belum lulus, coba lagi.'
    );
}
```

### Step 12: Course Completion → Certificate

```php
<?php
// app/Services/Learning/CourseCompletionChecker.php

namespace App\Services\Learning;

use App\Events\CourseCompleted;
use App\Models\Enrollment;

final class CourseCompletionChecker
{
    public function check(Enrollment $enrollment): bool
    {
        $course = $enrollment->course;

        // Cek semua mandatory lesson selesai
        $totalMandatory = $course->modules()
            ->withCount(['lessons' => fn ($q) => $q->where('is_mandatory', true)])
            ->get()
            ->sum('lessons_count');

        $completedMandatory = $enrollment->lessonProgress()
            ->whereHas('lesson', fn ($q) => $q->where('is_mandatory', true))
            ->where('status', 'completed')
            ->count();

        if ($completedMandatory < $totalMandatory) {
            return false;
        }

        // Cek final assessment passed
        $finalQuiz = $course->quizzes()->where('type', 'final_assessment')->first();
        if ($finalQuiz) {
            $passed = $enrollment->user->quizAttempts()
                ->where('quiz_id', $finalQuiz->id)
                ->where('passed', true)
                ->exists();

            if (! $passed) {
                return false;
            }
        }

        // Mark completed
        $enrollment->update([
            'status'       => 'completed',
            'progress_percent' => 100,
            'completed_at' => now(),
        ]);

        event(new CourseCompleted($enrollment));

        return true;
    }
}
```

### Listener: `IssueCertificateOnCompletion`

```php
<?php
// app/Listeners/IssueCertificateOnCompletion.php

namespace App\Listeners;

use App\Actions\IssueCertificateAction;
use App\Events\CourseCompleted;

final class IssueCertificateOnCompletion
{
    public function __construct(private readonly IssueCertificateAction $action) {}

    public function handle(CourseCompleted $event): void
    {
        $enrollment = $event->enrollment;

        if (! $enrollment->course->has_certificate) {
            return;
        }

        $this->action->execute($enrollment);
    }
}
```

### Action: `IssueCertificateAction`

```php
<?php
// app/Actions/IssueCertificateAction.php

namespace App\Actions;

use App\Models\Certificate;
use App\Models\CertificateTemplate;
use App\Models\Enrollment;
use Illuminate\Support\Str;

final class IssueCertificateAction
{
    public function execute(Enrollment $enrollment): Certificate
    {
        $course = $enrollment->course;
        $template = $course->certificate_template
            ?? CertificateTemplate::where('is_default', true)->first();

        $certificate = Certificate::create([
            'tenant_id'           => $enrollment->tenant_id,
            'user_id'             => $enrollment->user_id,
            'course_id'           => $course->id,
            'template_id'         => $template?->id,
            'certificate_number'  => $this->generateNumber($enrollment),
            'verification_code'   => Str::ulid()->toBase32(),
            'issued_at'           => now()->toDateString(),
            'expires_at'          => $course->cert_validity_years
                ? now()->addYears($course->cert_validity_years)->toDateString()
                : null,
            'status'              => 'active',
            'metadata'            => [
                'user_name'   => $enrollment->user->name,
                'course_title' => $course->title,
                'final_score' => $enrollment->finalQuizAttempt()?->score,
            ],
        ]);

        // Dispatch PDF generation
        GenerateCertificatePdfJob::dispatch($certificate)->onQueue('default');

        return $certificate;
    }

    private function generateNumber(Enrollment $enrollment): string
    {
        $year = now()->year;
        $sequential = Certificate::whereYear('issued_at', $year)->count() + 1;
        return sprintf('LP-%d-%06d-%s', $year, $sequential, Str::upper(Str::random(4)));
    }
}
```

### Step 13: View & Verify Certificate (F-033, F-034)

**Route Public Verification (F-034):**
```php
Route::get('/verify/{code}', [CertificateVerificationController::class, 'show'])->name('certificates.verify');
```

**Controller:**
```php
public function show(string $code)
{
    $certificate = Certificate::where('verification_code', $code)
        ->with(['user:id,name', 'course:id,title', 'tenant:id,name,branding'])
        ->first();

    return Inertia::render('public/verify-certificate', [
        'certificate' => $certificate ? CertificateVerificationResource::make($certificate) : null,
    ]);
}
```

## Fitur Pendukung B2C

### F-016 Rating & Review

```php
// Setelah complete, peserta bisa kasih review
public function store(StoreReviewRequest $request, Course $course)
{
    abort_unless(
        Enrollment::where('user_id', auth()->id())
            ->where('course_id', $course->id)
            ->where('status', 'completed')
            ->exists(),
        403,
        'Hanya peserta yang lulus boleh review.'
    );

    Review::updateOrCreate(
        ['user_id' => auth()->id(), 'course_id' => $course->id],
        $request->validated() + ['enrollment_id' => $request->enrollment_id]
    );

    return back()->with('success', 'Ulasan tersimpan.');
}
```

### F-017 Referral

Setiap user punya `referral_code`. Saat register, optional input referral code:

```php
// users table: tambah kolom referral_code, referred_by_user_id
// Saat orang yang di-refer beli course pertama → kasih reward ke referrer
```

### F-018 Gamification

Tabel `user_achievements`:
```php
Schema::create('user_achievements', function ($table) {
    $table->id();
    $table->foreignId('user_id')->constrained()->cascadeOnDelete();
    $table->string('type');                  // streak, badge, points
    $table->string('key');                   // first_course, 7_day_streak, 100_points
    $table->json('payload')->nullable();
    $table->timestamp('earned_at');
});
```

Listen ke event `LessonCompleted`, `CourseCompleted` untuk award badge.

### F-019 Community

Tabel `discussions`, `discussion_replies` per course atau learning_path. Bisa pakai package seperti `discuss` atau bikin sederhana.

## Frontend Pages Structure

```
resources/js/pages/b2c/
├── courses/
│   ├── index.tsx                 # F-009 catalog
│   ├── show.tsx                  # F-010 detail
│   └── preview.tsx               # F-011 free preview
├── checkout/
│   ├── create.tsx                # form checkout
│   └── show.tsx                  # display QR/VA after create
├── my-learning/
│   └── index.tsx                 # F-015 dashboard
├── learn/
│   └── show.tsx                  # F-022 video player + sidebar
├── certificates/
│   ├── index.tsx                 # list cert peserta
│   └── show.tsx                  # detail + download
└── reviews/
    └── create.tsx                # F-016 review form
```
