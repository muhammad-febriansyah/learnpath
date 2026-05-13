# 09 — Flow OJT (On-the-Job Training)

> OJT adalah modul yang membedakan LearnPath dari LMS biasa. Bukan cuma nonton video — peserta harus **praktik di tempat kerja**, upload bukti, dan dinilai supervisor sebelum dianggap kompeten.

## Aktor

- **Peserta** — yang menjalankan OJT, upload bukti
- **Supervisor** — yang menilai dan approve/reject
- **HR** — yang assign OJT dan monitor progress
- **Reviewer** (opsional) — second opinion untuk OJT high-stakes

## Fitur OJT (F-049 sampai F-055)

| ID | Fitur | Esensi |
|----|-------|--------|
| F-049 | OJT Assignment | Definisikan tugas praktik per course/path |
| F-050 | Checklist OJT | Item-item yang harus dikerjakan |
| F-051 | Evidence Upload | Foto, video, dokumen, catatan |
| F-052 | Supervisor Assessment | Penilaian per item + final |
| F-053 | Revision Workflow | Bisa minta revisi sebelum approve |
| F-054 | OJT Result → Skill Matrix | Nilai update kompetensi |
| F-055 | OJT Discussion | Komentar antar pihak |

## Konsep OJT

### OJT Assignment (Template)

Didefinisikan oleh instructor / HR — berisi:
- Judul & deskripsi
- Durasi (berapa hari setelah assigned)
- Kompetensi yang divalidasi
- Daftar **checklist items** dengan bobot

### OJT Submission (Instance)

Saat peserta mulai OJT, satu submission dibuat. Berisi:
- Status (draft, submitted, needs_revision, passed, failed)
- Supervisor yang nilai
- Score final
- Linked ke checklist items + evidences

### Checklist Items (Per Submission)

Mirror dari template, tapi status per submission. Bisa di-tick + upload evidence + dapat score.

### Evidences

Foto/video/dokumen/catatan yang upload peserta sebagai bukti.

## Flow Diagram

```
┌──────────────────┐
│ 1. HR/Course     │  Definisikan OJT Assignment +
│    Designer      │  Checklist items
│    Buat OJT      │
│    Template      │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ 2. Course /      │  Linked ke course atau learning path
│    Path linked   │
│    ke OJT        │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ 3. Peserta       │  Saat enrollment ke course yang
│    Auto-create   │  has_ojt=true → OjtSubmission(draft)
│    Submission    │  otomatis dibuat
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ 4. Peserta       │  Kerjakan checklist di lapangan
│    Lengkapi      │  Upload evidence per item
│    Checklist     │  Save as draft
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ 5. Peserta       │  Submit untuk dinilai
│    Submit        │  Status: draft → submitted
│                  │  event(OjtSubmitted)
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ 6. Supervisor    │  Notifikasi WA + email
│    Notif         │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ 7. Supervisor    │  Review per item:
│    Assess        │   • Ceklis is_completed
│                  │   • Beri score (rubrik 1-5)
│                  │   • Comment per item
└────────┬─────────┘
         │
         ▼
        ─┴─
       /   \
      /     \
  Need     OK
  revision? │
   │       │
   ▼       ▼
┌──────┐ ┌──────────────┐
│ 8a.  │ │ 8b. Approve  │
│ Req  │ │  → calculate │
│ Rev  │ │    final     │
│      │ │  → status    │
│ Stat │ │    passed/   │
│ =    │ │    failed    │
│ need │ │  → event     │
│ _rev │ │   (OjtAppr)  │
└──┬───┘ └──────┬───────┘
   │            │
   │            ▼
   │      ┌──────────────┐
   │      │ 9. Update    │
   │      │  Skill       │
   │      │  Matrix      │
   │      │  → User      │
   │      │   Compete    │
   │      │   ncies      │
   │      └──────┬───────┘
   │             │
   │             ▼
   │      ┌──────────────┐
   │      │ 10. Trigger  │
   │      │   Course     │
   │      │   Completion │
   │      │   check      │
   │      └──────────────┘
   │
   ▼
[Back to step 4]
Peserta revisi
& re-submit
```

## Detail Implementasi

### Step 1-2: Define OJT Assignment

```php
// app/Http/Controllers/B2B/OjtAssignmentController.php

public function store(StoreOjtAssignmentRequest $request)
{
    $ojt = DB::transaction(function () use ($request) {
        $ojt = OjtAssignment::create([
            'tenant_id'         => app(Tenant::class)?->id,
            'course_id'         => $request->course_id,
            'learning_path_id'  => $request->learning_path_id,
            'title'             => $request->title,
            'description'       => $request->description,
            'duration_days'     => $request->duration_days,
            'competencies'      => $request->competency_ids,
        ]);

        foreach ($request->checklists as $order => $checklist) {
            $ojt->checklists()->create([
                'title'             => $checklist['title'],
                'description'       => $checklist['description'] ?? null,
                'requires_evidence' => $checklist['requires_evidence'] ?? true,
                'weight'            => $checklist['weight'] ?? 1,
                'order'             => $order,
            ]);
        }

        // Mark course punya OJT
        if ($request->course_id) {
            Course::where('id', $request->course_id)->update(['has_ojt' => true]);
        }

        return $ojt;
    });

    return redirect()->route('b2b.ojt-assignments.show', $ojt)
        ->with('success', 'OJT Assignment berhasil dibuat.');
}
```

### Step 3: Auto-create Submission

Saat peserta enrolled ke course yang `has_ojt = true`:

```php
// app/Listeners/CreateOjtSubmissionOnEnrollment.php

final class CreateOjtSubmissionOnEnrollment
{
    public function handle(EnrollmentCreated $event): void
    {
        $enrollment = $event->enrollment;

        if (! $enrollment->course->has_ojt) {
            return;
        }

        $ojtAssignment = OjtAssignment::where('course_id', $enrollment->course_id)
            ->with('checklists:id,ojt_assignment_id')
            ->first();

        if (! $ojtAssignment) {
            return;
        }

        // Resolve supervisor dari Employee
        $supervisorId = Employee::where('user_id', $enrollment->user_id)
            ->where('tenant_id', $enrollment->tenant_id)
            ->with('supervisor:id,user_id')
            ->first()
            ?->supervisor
            ?->user_id;

        DB::transaction(function () use ($enrollment, $ojtAssignment, $supervisorId) {
            $submission = OjtSubmission::create([
                'tenant_id'          => $enrollment->tenant_id,
                'user_id'            => $enrollment->user_id,
                'ojt_assignment_id'  => $ojtAssignment->id,
                'enrollment_id'      => $enrollment->id,
                'supervisor_id'      => $supervisorId,
                'status'             => 'draft',
            ]);

            // Bikin checklist items mirror dari template
            foreach ($ojtAssignment->checklists as $checklist) {
                $submission->checklistItems()->create([
                    'ojt_checklist_id' => $checklist->id,
                    'is_completed'     => false,
                ]);
            }
        });
    }
}
```

### Step 4: Peserta Lengkapi Checklist

**Page:** `resources/js/pages/b2b/ojt/work.tsx`

Tampilan: list checklist dengan checkbox + upload evidence per item.

```php
// app/Http/Controllers/B2B/OjtSubmissionController.php

public function work(OjtSubmission $submission)
{
    $this->authorize('work', $submission);

    $submission->load([
        'ojtAssignment:id,title,description,duration_days',
        'ojtAssignment.checklists' => fn ($q) => $q->orderBy('order'),
        'checklistItems.ojtChecklist:id,title,description,weight,requires_evidence',
        'evidences:id,ojt_submission_id,ojt_checklist_id,type,file_url,description,created_at',
    ]);

    return Inertia::render('b2b/ojt/work', [
        'submission' => OjtSubmissionResource::make($submission),
    ]);
}

// Tick checklist + (optional) upload evidence
public function updateChecklist(
    UpdateOjtChecklistItemRequest $request,
    OjtSubmission $submission,
    OjtChecklistItem $item,
) {
    $this->authorize('work', $submission);

    abort_unless($item->ojt_submission_id === $submission->id, 404);

    $item->update([
        'is_completed'      => $request->boolean('is_completed'),
        'participant_notes' => $request->participant_notes,
    ]);

    return back();
}

// Upload evidence
public function storeEvidence(
    StoreEvidenceRequest $request,
    OjtSubmission $submission,
) {
    $this->authorize('work', $submission);

    $path = $request->file('file')->store(
        "tenants/{$submission->tenant_id}/ojt/{$submission->id}/evidence",
        's3'
    );

    $submission->evidences()->create([
        'ojt_checklist_id' => $request->ojt_checklist_id,
        'type'             => $request->type,
        'file_url'         => Storage::disk('s3')->url($path),
        'description'      => $request->description,
        'metadata'         => $request->metadata,
    ]);

    return back()->with('success', 'Bukti berhasil diupload.');
}

public function deleteEvidence(OjtSubmission $submission, OjtEvidence $evidence)
{
    $this->authorize('work', $submission);
    abort_unless($evidence->ojt_submission_id === $submission->id, 404);

    Storage::disk('s3')->delete(parse_url($evidence->file_url, PHP_URL_PATH));
    $evidence->delete();

    return back();
}
```

### Step 5: Peserta Submit

```php
public function submit(OjtSubmission $submission)
{
    $this->authorize('work', $submission);

    abort_unless($submission->status === 'draft', 422, 'Status tidak valid untuk submit.');

    // Validasi: semua checklist yang requires_evidence wajib ada evidence
    $missing = $submission->checklistItems()
        ->whereHas('ojtChecklist', fn ($q) => $q->where('requires_evidence', true))
        ->whereDoesntHave('evidences')
        ->count();

    if ($missing > 0) {
        return back()->withErrors([
            'submit' => "Masih ada {$missing} checklist yang butuh bukti tapi belum diupload."
        ]);
    }

    DB::transaction(function () use ($submission) {
        $submission->update([
            'status'       => 'submitted',
            'submitted_at' => now(),
        ]);

        $submission->comments()->create([
            'user_id' => auth()->id(),
            'action'  => 'submit',
            'content' => 'Submission diserahkan untuk dinilai supervisor.',
        ]);
    });

    event(new OjtSubmitted($submission));

    return redirect()->route('b2b.ojt.show', $submission)
        ->with('success', 'OJT berhasil diserahkan ke supervisor.');
}
```

### Step 6: Notify Supervisor

```php
// app/Listeners/NotifySupervisorOnOjtSubmitted.php

final class NotifySupervisorOnOjtSubmitted
{
    public function handle(OjtSubmitted $event): void
    {
        $submission = $event->submission;
        $submission->loadMissing('supervisor', 'user');

        if (! $submission->supervisor) {
            return;
        }

        $submission->supervisor->notify(
            new OjtAwaitingAssessment($submission)
        );
    }
}
```

### Step 7: Supervisor Assess

**Page:** `resources/js/pages/b2b/ojt/assess.tsx`

```php
// app/Http/Controllers/B2B/OjtAssessmentController.php

public function show(OjtSubmission $submission)
{
    $this->authorize('assess', $submission);

    $submission->load([
        'user:id,name,email,avatar_url',
        'user.employee.position:id,name',
        'ojtAssignment:id,title,description,competencies',
        'ojtAssignment.checklists' => fn ($q) => $q->orderBy('order'),
        'checklistItems.ojtChecklist:id,title,weight,requires_evidence',
        'evidences:id,ojt_submission_id,ojt_checklist_id,type,file_url,description',
        'comments' => fn ($q) => $q->with('user:id,name,avatar_url')->latest(),
    ]);

    return Inertia::render('b2b/ojt/assess', [
        'submission' => OjtSubmissionResource::make($submission),
    ]);
}

public function score(ScoreOjtChecklistItemRequest $request, OjtSubmission $submission, OjtChecklistItem $item)
{
    $this->authorize('assess', $submission);

    abort_unless($item->ojt_submission_id === $submission->id, 404);

    $item->update([
        'score'            => $request->score,
        'supervisor_notes' => $request->supervisor_notes,
    ]);

    return back();
}

public function requestRevision(RequestRevisionRequest $request, OjtSubmission $submission)
{
    $this->authorize('assess', $submission);

    DB::transaction(function () use ($request, $submission) {
        $submission->update(['status' => 'needs_revision']);

        $submission->comments()->create([
            'user_id' => auth()->id(),
            'action'  => 'request_revision',
            'content' => $request->notes,
        ]);
    });

    event(new OjtRevisionRequested($submission, $request->notes));

    return redirect()->route('b2b.ojt-assessments.show', $submission)
        ->with('success', 'Revisi diminta. Peserta akan diberi tahu.');
}

public function approve(ApproveOjtRequest $request, OjtSubmission $submission)
{
    $this->authorize('assess', $submission);

    // Pastikan semua checklist sudah di-score
    $unscored = $submission->checklistItems()->whereNull('score')->count();
    abort_if($unscored > 0, 422, "Masih ada {$unscored} checklist yang belum dinilai.");

    DB::transaction(function () use ($request, $submission) {
        // Calculate final score: weighted average
        $finalScore = $this->calculateFinalScore($submission);
        
        $passed = $finalScore >= ($submission->ojtAssignment->passing_score ?? 70);

        $submission->update([
            'status'             => $passed ? 'passed' : 'failed',
            'final_score'        => $finalScore,
            'supervisor_notes'   => $request->notes,
            'assessed_at'        => now(),
        ]);

        $submission->comments()->create([
            'user_id' => auth()->id(),
            'action'  => $passed ? 'approve' : 'reject',
            'content' => $request->notes ?? ($passed ? 'OJT lulus.' : 'OJT tidak lulus.'),
        ]);
    });

    if ($submission->fresh()->status === 'passed') {
        event(new OjtApproved($submission));
    } else {
        event(new OjtFailed($submission));
    }

    return redirect()->route('b2b.ojt-assessments.show', $submission)
        ->with('success', 'Penilaian selesai.');
}

private function calculateFinalScore(OjtSubmission $submission): float
{
    $items = $submission->checklistItems()->with('ojtChecklist:id,weight')->get();

    $totalWeighted = 0;
    $totalWeight   = 0;

    foreach ($items as $item) {
        $weight = $item->ojtChecklist->weight;
        $score  = $item->score ?? 0;
        // Score dari 1-5 di-normalize ke 0-100
        $normalizedScore = ($score / 5) * 100;
        $totalWeighted += $normalizedScore * $weight;
        $totalWeight   += $weight;
    }

    return $totalWeight > 0 ? round($totalWeighted / $totalWeight, 2) : 0;
}
```

### Step 9: Update Skill Matrix (F-054)

```php
// app/Listeners/UpdateSkillMatrixOnOjtApproved.php

final class UpdateSkillMatrixOnOjtApproved
{
    public function __construct(private readonly CompetencyCalculator $calculator) {}

    public function handle(OjtApproved $event): void
    {
        $submission = $event->submission;
        $competencyIds = $submission->ojtAssignment->competencies ?? [];

        foreach ($competencyIds as $competencyId) {
            $competency = Competency::find($competencyId);
            if (! $competency) continue;

            // Konversi skor 0-100 → level 1..max_level
            $level = $this->scoreToLevel($submission->final_score, $competency->max_level);

            UserCompetency::create([
                'tenant_id'        => $submission->tenant_id,
                'user_id'          => $submission->user_id,
                'competency_id'    => $competencyId,
                'actual_level'     => $level,
                'source'           => 'ojt',
                'sourceable_type'  => OjtSubmission::class,
                'sourceable_id'    => $submission->id,
                'score'            => $submission->final_score,
                'achieved_at'      => $submission->assessed_at,
                'expires_at'       => null,
            ]);

            // Recalculate profile
            $this->calculator->recalculateProfile($submission->user_id, $competencyId);
        }
    }

    private function scoreToLevel(float $score, int $maxLevel): int
    {
        // 0-60   → level 1
        // 60-70  → level 2
        // 70-80  → level 3
        // 80-90  → level 4
        // 90-100 → level 5
        return min($maxLevel, max(1, (int) ceil(($score - 50) / 10)));
    }
}
```

### Step 10: Trigger Course Completion Check

OJT yang passed tidak otomatis bikin course completed — masih perlu cek semua lesson + final assessment juga.

```php
// app/Listeners/CheckCourseCompletionOnOjtApproved.php

final class CheckCourseCompletionOnOjtApproved
{
    public function __construct(private readonly CourseCompletionChecker $checker) {}

    public function handle(OjtApproved $event): void
    {
        if ($event->submission->enrollment) {
            $this->checker->check($event->submission->enrollment);
        }
    }
}
```

Dan `CourseCompletionChecker` ditambahkan logic: kalau course `has_ojt`, OJT harus passed:

```php
// app/Services/Learning/CourseCompletionChecker.php (updated)

public function check(Enrollment $enrollment): bool
{
    // ... cek lesson & final quiz (sudah ada di flow B2C)

    // Tambahan: kalau course punya OJT, OJT harus passed
    if ($enrollment->course->has_ojt) {
        $ojtPassed = OjtSubmission::where('enrollment_id', $enrollment->id)
            ->where('status', 'passed')
            ->exists();

        if (! $ojtPassed) {
            return false;
        }
    }

    // Lanjut mark completed + issue cert
    // ...
}
```

## Discussion Thread (F-055)

Selama OJT, peserta dan supervisor bisa diskusi via komentar:

```php
// app/Http/Controllers/B2B/OjtCommentController.php

public function store(StoreOjtCommentRequest $request, OjtSubmission $submission)
{
    $this->authorize('view', $submission);

    $comment = $submission->comments()->create([
        'user_id' => auth()->id(),
        'content' => $request->content,
        'action'  => null,
    ]);

    // Notify yang berkepentingan
    if (auth()->id() === $submission->user_id) {
        // Peserta comment → notify supervisor
        $submission->supervisor?->notify(new OjtNewComment($submission, $comment));
    } else {
        // Supervisor comment → notify peserta
        $submission->user->notify(new OjtNewComment($submission, $comment));
    }

    return back();
}
```

## Page: Peserta Lihat List OJT

```php
// app/Http/Controllers/B2B/OjtSubmissionController.php

public function index(Request $request)
{
    $submissions = OjtSubmission::query()
        ->where('user_id', auth()->id())
        ->with([
            'ojtAssignment:id,title,duration_days',
            'supervisor:id,name',
        ])
        ->withCount([
            'checklistItems',
            'checklistItems as completed_items_count' => fn ($q) => $q->where('is_completed', true),
        ])
        ->when($request->status, fn ($q, $s) => $q->where('status', $s))
        ->latest()
        ->paginate(15);

    return Inertia::render('b2b/ojt/index', [
        'submissions' => OjtSubmissionResource::collection($submissions),
        'filters'     => $request->only(['status']),
    ]);
}
```

## Page: Supervisor Lihat Inbox

```php
public function inbox(Request $request)
{
    $submissions = OjtSubmission::query()
        ->where('supervisor_id', auth()->id())
        ->with([
            'user:id,name,avatar_url',
            'user.employee.position:id,name',
            'ojtAssignment:id,title',
        ])
        ->withCount('evidences')
        ->when($request->status, fn ($q, $s) => $q->where('status', $s))
        ->orderByRaw("CASE status
            WHEN 'submitted' THEN 1
            WHEN 'needs_revision' THEN 2
            WHEN 'draft' THEN 3
            ELSE 4
        END")
        ->latest('submitted_at')
        ->paginate(15);

    return Inertia::render('b2b/ojt-supervisor/inbox', [
        'submissions' => OjtSubmissionResource::collection($submissions),
        'filters'     => $request->only(['status']),
    ]);
}
```

## Policies

```php
// app/Policies/OjtSubmissionPolicy.php

class OjtSubmissionPolicy
{
    public function view(User $user, OjtSubmission $submission): bool
    {
        return $submission->user_id === $user->id
            || $submission->supervisor_id === $user->id
            || $user->hasRole(['hr', 'tenant_admin', 'super_admin']);
    }

    public function work(User $user, OjtSubmission $submission): bool
    {
        return $submission->user_id === $user->id
            && in_array($submission->status, ['draft', 'needs_revision']);
    }

    public function assess(User $user, OjtSubmission $submission): bool
    {
        return $submission->supervisor_id === $user->id
            && $submission->status === 'submitted';
    }
}
```

## Frontend Pages Structure

```
resources/js/pages/b2b/
├── ojt-assignments/                # Template OJT (HR/designer)
│   ├── index.tsx
│   ├── create.tsx
│   ├── edit.tsx
│   └── show.tsx
├── ojt/                            # Peserta side
│   ├── index.tsx                   # List OJT saya
│   ├── show.tsx                    # Detail OJT
│   └── work.tsx                    # Halaman kerjakan OJT (checklist + evidence)
└── ojt-supervisor/                 # Supervisor side
    ├── inbox.tsx                   # Inbox OJT untuk dinilai
    └── assess.tsx                  # Halaman nilai OJT
```

## Notification Templates

```php
// app/Notifications/OjtAwaitingAssessment.php
class OjtAwaitingAssessment extends Notification implements ShouldQueue
{
    public function via($notifiable): array
    {
        return ['mail', 'database', WhatsAppChannel::class];
    }

    public function toMail($notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject("OJT Menunggu Penilaian: {$this->submission->user->name}")
            ->line("{$this->submission->user->name} telah submit OJT '{$this->submission->ojtAssignment->title}' dan menunggu penilaian Anda.")
            ->action('Buka untuk Menilai', route('b2b.ojt-assessments.show', $this->submission));
    }
}

// app/Notifications/OjtRevisionRequested.php
// app/Notifications/OjtApproved.php
// app/Notifications/OjtFailed.php
// app/Notifications/OjtNewComment.php
```
