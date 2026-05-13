# 11 — Flow Partner / Instructor

> Partner = Instructor individu atau lembaga training yang upload course mereka ke LearnPath. Sumber supply konten marketplace dan B2B. Revenue share model.

## Aktor

- **Visitor / Calon Instructor** — apply jadi instructor
- **Instructor** — upload & kelola course mereka
- **Partner Admin** — admin di sisi lembaga partner, kelola instructor mereka
- **Reviewer** — internal LearnPath, QA course sebelum publish
- **Finance** — handle payout approval

## Fitur Partner (F-064 sampai F-072)

| ID | Fitur | Esensi |
|----|-------|--------|
| F-064 | Instructor Registration | Apply jadi instructor |
| F-065 | Instructor Approval | Verifikasi & approve |
| F-066 | Instructor Dashboard | Stats penjualan & engagement |
| F-067 | Course Upload | Builder course (sama dgn admin) |
| F-068 | Course Review Queue | Reviewer approve sebelum publish |
| F-069 | Revenue Share | Hitung bagi hasil |
| F-070 | Payout Request | Request pencairan |
| F-071 | Partner Lembaga | Multi-instructor di satu partner |
| F-072 | Instructor Profile Public | Halaman profil publik |

## Flow 1: Apply Jadi Instructor

```
┌──────────────────┐
│ 1. Visitor klik  │  GET /apply-instructor
│   "Jadi          │
│    Instructor"   │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ 2. Daftar atau   │  Kalau belum register → register dulu
│   login          │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ 3. Isi form      │  • Display name
│   apply          │  • Bio
│                  │  • Expertise
│                  │  • Portfolio link / sample course
│                  │  • KTP & NPWP (untuk verifikasi)
│                  │  • Bank account (untuk payout)
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ 4. Submit        │  POST /apply-instructor
│   application    │   • Create InstructorProfile (status=pending)
│                  │   • Notify admin reviewer
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ 5. Admin         │  Reviewer di Super Admin panel
│   reviewer       │   • Lihat profile + dokumen
│   review         │   • Approve / reject
└────────┬─────────┘
         │
         ├── Reject → notify user dengan alasan
         │
         └── Approve
                   │
                   ▼
         ┌──────────────────┐
         │ 6. Account       │  • status = approved
         │   activated      │  • Assign role "instructor"
         │                  │  • Email + WA konfirmasi
         │                  │  • Link ke dashboard instructor
         └──────────────────┘
```

### Step 3-4: Application Form

```php
// app/Http/Controllers/Partner/InstructorApplicationController.php

public function create()
{
    abort_if(auth()->user()?->instructorProfile, 403, 'Anda sudah jadi instructor.');

    return Inertia::render('partner/apply/create');
}

public function store(StoreInstructorApplicationRequest $request)
{
    DB::transaction(function () use ($request) {
        $profile = InstructorProfile::create([
            'user_id'      => auth()->id(),
            'display_name' => $request->display_name,
            'bio'          => $request->bio,
            'expertise'    => $request->expertise,
            'social_links' => $request->social_links,
            'status'       => 'pending',
            'revenue_share_percent' => 70.00,  // default, bisa di-adjust admin
        ]);

        // Upload dokumen verifikasi
        if ($request->hasFile('ktp')) {
            $profile->addMediaFromRequest('ktp')->toMediaCollection('verification_docs');
        }
        if ($request->hasFile('npwp')) {
            $profile->addMediaFromRequest('npwp')->toMediaCollection('verification_docs');
        }

        // Simpan bank info (encrypted)
        $profile->bankInfo()->create([
            'bank_name'   => $request->bank_name,
            'account_number' => encrypt($request->account_number),
            'account_name'   => $request->account_name,
        ]);

        // Notify reviewer
        User::role('super_admin')->each(fn ($admin) =>
            $admin->notify(new NewInstructorApplication($profile))
        );
    });

    return redirect()->route('home')
        ->with('success', 'Aplikasi Anda dikirim. Tim kami akan review dalam 2-3 hari kerja.');
}
```

### Step 5-6: Admin Approval

```php
// app/Http/Controllers/Admin/InstructorApprovalController.php

public function approve(ApproveInstructorRequest $request, InstructorProfile $profile)
{
    DB::transaction(function () use ($request, $profile) {
        $profile->update([
            'status'                => 'approved',
            'approved_at'           => now(),
            'approved_by'           => auth()->id(),
            'revenue_share_percent' => $request->revenue_share_percent ?? 70,
        ]);

        $profile->user->assignRole('instructor');

        $profile->user->notify(new InstructorApproved($profile));
    });

    return back()->with('success', 'Instructor diterima.');
}

public function reject(RejectInstructorRequest $request, InstructorProfile $profile)
{
    $profile->update([
        'status' => 'rejected',
    ]);

    $profile->user->notify(new InstructorRejected($profile, $request->reason));

    return back()->with('success', 'Aplikasi ditolak.');
}
```

## Flow 2: Instructor Upload Course

```
┌──────────────────┐
│ 1. Buat course   │  POST /partner/courses
│   draft          │  Course dengan instructor_id = auth()->id()
│                  │  Status: draft
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ 2. Tambah        │  Module → Lesson → Konten
│   konten         │   • Video (upload ke Cloudflare Stream)
│                  │   • PDF (upload ke R2)
│                  │   • Quiz
│                  │   • Assignment
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ 3. Set           │  • Price
│   metadata       │  • Cover, preview video
│                  │  • Learning objectives
│                  │  • Map competencies
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ 4. Submit untuk  │  POST /partner/courses/{course}/submit
│   review         │  Status: draft → in_review
│                  │  Notify reviewer
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ 5. Reviewer      │  Bukan instructor, dari internal LearnPath
│   QA             │   • Cek kualitas video / audio
│                  │   • Cek kelengkapan silabus
│                  │   • Cek kesesuaian dengan deskripsi
│                  │   • Cek konten plagiarism (AI tool optional)
└────────┬─────────┘
         │
         ├─ Reject → kasih feedback → instructor revisi
         │
         └─ Approve
                  │
                  ▼
         ┌──────────────────┐
         │ 6. Publish       │  Status: in_review → published
         │                  │  published_at = now()
         │                  │  Listed di public catalog
         └──────────────────┘
```

### Step 4: Submit for Review

```php
// app/Http/Controllers/Partner/CourseController.php

public function submit(Course $course)
{
    $this->authorize('update', $course);

    abort_unless($course->status === 'draft', 422, 'Course bukan dalam status draft.');

    // Validasi minimal
    $this->validateCourseReady($course);

    DB::transaction(function () use ($course) {
        $course->update(['status' => 'in_review']);

        CourseReview::create([
            'course_id' => $course->id,
            'submitted_by' => auth()->id(),
            'status' => 'pending',
            'submitted_at' => now(),
        ]);
    });

    // Notify reviewer
    User::role('reviewer')->each(fn ($r) =>
        $r->notify(new CourseAwaitingReview($course))
    );

    return back()->with('success', 'Course berhasil disubmit untuk review.');
}

private function validateCourseReady(Course $course): void
{
    $course->loadCount('modules', 'modules.lessons');

    if ($course->modules_count === 0) {
        throw ValidationException::withMessages(['module' => 'Minimal 1 module diperlukan.']);
    }

    $totalLessons = $course->modules()->withCount('lessons')->get()->sum('lessons_count');
    if ($totalLessons < 3) {
        throw ValidationException::withMessages(['lesson' => 'Minimal 3 lesson diperlukan.']);
    }

    if (! $course->cover_url) {
        throw ValidationException::withMessages(['cover' => 'Cover image wajib.']);
    }
}
```

### Step 5: Course Review (F-068)

```php
// app/Http/Controllers/Admin/CourseReviewController.php

public function queue()
{
    $courses = Course::query()
        ->where('status', 'in_review')
        ->with(['instructor:id,name', 'category:id,name'])
        ->withCount(['modules', 'modules as lessons_count' => fn ($q) =>
            $q->join('lessons', 'lessons.module_id', '=', 'modules.id')
        ])
        ->oldest('updated_at')
        ->paginate(20);

    return Inertia::render('admin/course-review/queue', [
        'courses' => CourseResource::collection($courses),
    ]);
}

public function review(Course $course)
{
    $course->load([
        'instructor:id,name,email',
        'category:id,name',
        'modules' => fn ($q) => $q->orderBy('order'),
        'modules.lessons' => fn ($q) => $q->orderBy('order'),
        'competencies:id,name,code',
    ]);

    return Inertia::render('admin/course-review/show', [
        'course' => CourseDetailResource::make($course),
    ]);
}

public function approve(ApproveCourseRequest $request, Course $course)
{
    DB::transaction(function () use ($course) {
        $course->update([
            'status'       => 'published',
            'published_at' => now(),
        ]);

        CourseReview::where('course_id', $course->id)
            ->where('status', 'pending')
            ->update([
                'status'      => 'approved',
                'reviewed_by' => auth()->id(),
                'reviewed_at' => now(),
            ]);
    });

    $course->instructor->notify(new CoursePublished($course));

    return redirect()->route('admin.course-review.queue')
        ->with('success', "Course '{$course->title}' diterbitkan.");
}

public function reject(RejectCourseRequest $request, Course $course)
{
    DB::transaction(function () use ($request, $course) {
        $course->update(['status' => 'draft']);

        CourseReview::where('course_id', $course->id)
            ->where('status', 'pending')
            ->update([
                'status'           => 'rejected',
                'reviewed_by'      => auth()->id(),
                'reviewed_at'      => now(),
                'reviewer_feedback' => $request->feedback,
            ]);
    });

    $course->instructor->notify(new CourseRejected($course, $request->feedback));

    return redirect()->route('admin.course-review.queue')
        ->with('success', 'Feedback dikirim ke instructor.');
}
```

## Flow 3: Revenue Share Calculation (F-069)

```
┌─────────────────────────┐
│ event(OrderPaid)        │
│ untuk course berinstr.  │
└──────────┬──────────────┘
           │
           ▼
┌─────────────────────────┐
│ Listener:               │
│ CalculateRevenueShare   │
│  ┌─────────────────┐    │
│  │ Hitung:         │    │
│  │  net = total -  │    │
│  │  payment fee    │    │
│  │  instruktur =   │    │
│  │  net × share%   │    │
│  │  platform =     │    │
│  │  net - instr    │    │
│  └─────────────────┘    │
└──────────┬──────────────┘
           │
           ▼
┌─────────────────────────┐
│ Insert revenue_shares   │
│  status = locked        │
│  (locked period 30 hari │
│   untuk handle refund)  │
└──────────┬──────────────┘
           │
           ▼ (30 hari kemudian via cron)
┌─────────────────────────┐
│ Cron: unlock funds      │
│  status = available     │
│  available_at = now()   │
└─────────────────────────┘
```

### Listener: Calculate Revenue Share

```php
// app/Listeners/CalculateRevenueShareOnOrderPaid.php

final class CalculateRevenueShareOnOrderPaid
{
    public function handle(OrderPaid $event): void
    {
        $order = $event->order;
        $order->loadMissing('items.purchasable', 'payments');

        foreach ($order->items as $item) {
            if (! $item->purchasable instanceof Course) continue;

            $course = $item->purchasable;
            if (! $course->instructor_id) continue;  // Course tanpa instructor (LearnPath internal)

            $instructor = $course->instructor;
            $profile = $instructor->instructorProfile;
            if (! $profile) continue;

            $orderAmount  = $item->subtotal;
            $gatewayFee   = $order->payments->sum('fee') * ($item->subtotal / $order->total);
            $netAmount    = $orderAmount - $gatewayFee;
            $sharePercent = $profile->revenue_share_percent;
            $instructorShare = (int) round($netAmount * $sharePercent / 100);
            $platformShare   = $netAmount - $instructorShare;

            RevenueShare::create([
                'order_id'         => $order->id,
                'instructor_id'    => $instructor->id,
                'course_id'        => $course->id,
                'order_amount'     => $orderAmount,
                'gateway_fee'      => $gatewayFee,
                'net_amount'       => $netAmount,
                'share_percent'    => $sharePercent,
                'instructor_share' => $instructorShare,
                'platform_share'   => $platformShare,
                'status'           => 'locked',
                'available_at'     => now()->addDays(30),  // refund window
            ]);
        }
    }
}
```

### Cron: Unlock Funds

```php
// app/Console/Commands/UnlockRevenueShares.php

class UnlockRevenueShares extends Command
{
    protected $signature = 'revenue-share:unlock';

    public function handle(): int
    {
        $count = RevenueShare::query()
            ->where('status', 'locked')
            ->where('available_at', '<=', now())
            ->update(['status' => 'available']);

        $this->info("Unlocked {$count} revenue shares.");

        return self::SUCCESS;
    }
}

// Schedule daily
Schedule::command('revenue-share:unlock')->dailyAt('01:00');
```

### Instructor Dashboard (F-066)

```php
// app/Http/Controllers/Partner/DashboardController.php

public function index()
{
    $user = auth()->user();

    $stats = Cache::remember("instructor.{$user->id}.dashboard", 300, function () use ($user) {
        $courseIds = Course::where('instructor_id', $user->id)->pluck('id');

        return [
            'total_courses'      => $courseIds->count(),
            'published_courses'  => Course::whereIn('id', $courseIds)
                ->where('status', 'published')->count(),
            'total_students'     => Enrollment::whereIn('course_id', $courseIds)
                ->distinct('user_id')->count('user_id'),
            'active_enrollments' => Enrollment::whereIn('course_id', $courseIds)
                ->where('status', 'active')->count(),
            'completed_30d'      => Enrollment::whereIn('course_id', $courseIds)
                ->where('status', 'completed')
                ->where('completed_at', '>=', now()->subDays(30))
                ->count(),
            'avg_rating'         => Review::whereIn('course_id', $courseIds)->avg('rating'),
            
            // Revenue
            'earnings_locked'    => RevenueShare::where('instructor_id', $user->id)
                ->where('status', 'locked')->sum('instructor_share'),
            'earnings_available' => RevenueShare::where('instructor_id', $user->id)
                ->where('status', 'available')->sum('instructor_share'),
            'earnings_paid'      => RevenueShare::where('instructor_id', $user->id)
                ->where('status', 'paid')->sum('instructor_share'),
            'earnings_30d'       => RevenueShare::where('instructor_id', $user->id)
                ->where('created_at', '>=', now()->subDays(30))
                ->sum('instructor_share'),
        ];
    });

    $recentEnrollments = Enrollment::query()
        ->whereHas('course', fn ($q) => $q->where('instructor_id', $user->id))
        ->with(['user:id,name,avatar_url', 'course:id,title'])
        ->latest()
        ->limit(10)
        ->get();

    $topCourses = Course::query()
        ->where('instructor_id', $user->id)
        ->withCount('enrollments')
        ->withAvg('reviews', 'rating')
        ->orderByDesc('enrollments_count')
        ->limit(5)
        ->get();

    return Inertia::render('partner/dashboard/index', [
        'stats'             => $stats,
        'recentEnrollments' => $recentEnrollments,
        'topCourses'        => $topCourses,
    ]);
}
```

## Flow 4: Payout Request (F-070)

```
┌──────────────────┐
│ 1. Instructor    │  GET /partner/payouts/create
│   lihat saldo    │  Saldo = sum(instructor_share where status=available)
│   available      │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ 2. Request       │  POST /partner/payouts
│   payout         │   • Minimum Rp 100rb
│                  │   • Bank info dari profile
│                  │   • Status: requested
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ 3. Finance       │  Admin lihat antrian payout
│   review         │  Verifikasi saldo
└────────┬─────────┘
         │
         ├─ Reject (jika ada issue) → kembalikan saldo
         │
         └─ Approve
                  │
                  ▼
         ┌──────────────────┐
         │ 4. Finance       │  Manual transfer via banking app
         │   transfer       │  Upload bukti transfer
         │   manual         │  Status: transferred
         └────────┬─────────┘
                  │
                  ▼
         ┌──────────────────┐
         │ 5. Mark all      │  revenue_shares yang terkait
         │   linked         │  → status = paid
         │   shares paid    │
         └──────────────────┘
```

### Instructor Request Payout

```php
// app/Http/Controllers/Partner/PayoutController.php

public function create()
{
    $availableBalance = RevenueShare::where('instructor_id', auth()->id())
        ->where('status', 'available')
        ->sum('instructor_share');

    $profile = auth()->user()->instructorProfile()->with('bankInfo')->first();

    return Inertia::render('partner/payouts/create', [
        'availableBalance' => $availableBalance,
        'bankInfo'         => $profile->bankInfo,
    ]);
}

public function store(StorePayoutRequest $request)
{
    $availableShares = RevenueShare::where('instructor_id', auth()->id())
        ->where('status', 'available')
        ->get();

    $availableBalance = $availableShares->sum('instructor_share');

    abort_if($request->amount > $availableBalance, 422, 'Jumlah melebihi saldo.');
    abort_if($request->amount < 100_000, 422, 'Minimum payout Rp 100.000.');

    $payout = DB::transaction(function () use ($request, $availableShares) {
        $profile = auth()->user()->instructorProfile->loadMissing('bankInfo');

        $payout = Payout::create([
            'instructor_id'        => auth()->id(),
            'payout_number'        => sprintf('PAYOUT-%s-%s', now()->format('Ymd'), Str::upper(Str::random(6))),
            'amount'               => $request->amount,
            'status'               => 'requested',
            'bank_name'            => $profile->bankInfo->bank_name,
            'bank_account_number'  => decrypt($profile->bankInfo->account_number),
            'bank_account_name'    => $profile->bankInfo->account_name,
        ]);

        // Link revenue shares ke payout ini (FIFO oldest first)
        $remaining = $request->amount;
        foreach ($availableShares->sortBy('created_at') as $share) {
            if ($remaining <= 0) break;

            // Untuk simplicity, full share atau skip (tidak partial)
            if ($share->instructor_share <= $remaining) {
                $share->update(['payout_id' => $payout->id]);
                $remaining -= $share->instructor_share;
            }
        }

        return $payout;
    });

    User::role(['finance', 'super_admin'])->each(fn ($u) =>
        $u->notify(new PayoutRequested($payout))
    );

    return redirect()->route('partner.payouts.show', $payout)
        ->with('success', 'Permintaan payout dikirim.');
}
```

### Finance Approve & Mark Paid

```php
// app/Http/Controllers/Admin/PayoutController.php

public function approve(Payout $payout)
{
    $payout->update([
        'status'      => 'approved',
        'approved_by' => auth()->id(),
        'approved_at' => now(),
    ]);

    return back()->with('success', 'Payout disetujui. Silakan transfer manual.');
}

public function markTransferred(MarkTransferredRequest $request, Payout $payout)
{
    DB::transaction(function () use ($request, $payout) {
        $payout->update([
            'status'             => 'transferred',
            'transferred_at'     => now(),
            'transfer_reference' => $request->transfer_reference,
            'notes'              => $request->notes,
        ]);

        // Tandai semua revenue shares yang linked sebagai paid
        RevenueShare::where('payout_id', $payout->id)
            ->update(['status' => 'paid']);

        if ($request->hasFile('proof')) {
            $path = $request->file('proof')->store('payouts/proofs', 's3');
            $payout->update(['proof_url' => Storage::disk('s3')->url($path)]);
        }
    });

    $payout->instructor->notify(new PayoutTransferred($payout));

    return back()->with('success', 'Payout berhasil ditransfer.');
}

public function reject(RejectPayoutRequest $request, Payout $payout)
{
    DB::transaction(function () use ($request, $payout) {
        $payout->update([
            'status' => 'rejected',
            'notes'  => $request->reason,
        ]);

        // Unlink revenue shares, kembalikan ke available
        RevenueShare::where('payout_id', $payout->id)
            ->update(['payout_id' => null]);
    });

    $payout->instructor->notify(new PayoutRejected($payout, $request->reason));

    return back()->with('success', 'Payout ditolak.');
}
```

## Flow 5: Partner Lembaga (F-071)

Untuk lembaga training yang punya banyak instructor:

```php
// Tenant type = 'partner'
// User dengan role 'tenant_admin' di tenant tersebut = Partner Admin
// User dengan role 'instructor' di tenant tersebut = anggota instructor partner

// Partner Admin bisa:
//  - Lihat list instructor di lembaganya
//  - Lihat penjualan agregat semua instructor
//  - Invite instructor baru ke lembaga
//  - Lihat payout per instructor

class PartnerAdminController extends Controller
{
    public function instructors()
    {
        $tenant = app(Tenant::class);
        abort_unless($tenant->type === 'partner', 403);

        $instructors = User::query()
            ->whereHas('tenants', fn ($q) =>
                $q->where('tenant_id', $tenant->id)
                  ->where('tenant_user.role', 'instructor'))
            ->with('instructorProfile')
            ->withCount(['courses' => fn ($q) => $q->where('status', 'published')])
            ->paginate(20);

        return Inertia::render('partner-admin/instructors/index', [
            'instructors' => $instructors,
        ]);
    }

    // Revenue share dipotong dulu untuk lembaga, baru ke instructor
    // Misal: 70% revenue → 60% partner, 10% instructor; atau langsung ke partner
    //        configurable di tenant settings
}
```

## Flow 6: Public Instructor Profile (F-072)

```php
// app/Http/Controllers/InstructorProfileController.php

public function show(InstructorProfile $instructor)
{
    abort_unless($instructor->status === 'approved', 404);

    $instructor->load(['user:id,name,avatar_url']);

    $courses = Course::query()
        ->where('instructor_id', $instructor->user_id)
        ->where('status', 'published')
        ->where('visibility', 'public')
        ->withCount('enrollments')
        ->withAvg('reviews', 'rating')
        ->orderByDesc('published_at')
        ->paginate(12);

    return Inertia::render('public/instructor-profile', [
        'instructor' => $instructor,
        'courses'    => CourseResource::collection($courses),
    ]);
}
```

## Frontend Pages Structure

```
resources/js/pages/partner/
├── apply/
│   ├── create.tsx                  # F-064 application form
│   └── thank-you.tsx
├── dashboard/
│   └── index.tsx                   # F-066 stats + revenue
├── courses/
│   ├── index.tsx                   # course saya
│   ├── create.tsx
│   ├── edit.tsx                    # editor builder (lihat Learning Engine docs)
│   └── show.tsx
├── students/
│   └── index.tsx                   # list siswa per course
├── earnings/
│   └── index.tsx                   # detail revenue share
├── payouts/
│   ├── index.tsx                   # F-070 history payout
│   ├── create.tsx                  # request payout
│   └── show.tsx
└── profile/
    └── edit.tsx                    # update profile public

resources/js/pages/partner-admin/   # untuk lembaga partner
├── dashboard/
│   └── index.tsx
├── instructors/
│   ├── index.tsx                   # F-071 list instructor anggota
│   └── show.tsx
└── earnings/
    └── index.tsx                   # earnings agregat

resources/js/pages/admin/           # internal LearnPath
├── instructor-applications/
│   ├── index.tsx                   # F-065 queue approval
│   └── show.tsx
├── course-review/
│   ├── queue.tsx                   # F-068 queue
│   └── show.tsx
└── payouts/
    ├── index.tsx                   # F-070 admin queue
    └── show.tsx
```

## Notifications

```php
// app/Notifications/
// - NewInstructorApplication (ke admin)
// - InstructorApproved (ke applicant)
// - InstructorRejected (ke applicant)
// - CourseAwaitingReview (ke reviewer)
// - CoursePublished (ke instructor)
// - CourseRejected (ke instructor + feedback)
// - PayoutRequested (ke finance)
// - PayoutTransferred (ke instructor)
// - PayoutRejected (ke instructor)
// - NewEnrollment (ke instructor — opsional, bisa weekly digest)
// - NewReview (ke instructor — kalau rating rendah, langsung notif)
```
