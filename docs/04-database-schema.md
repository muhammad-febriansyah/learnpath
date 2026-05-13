# 04 — Database Schema (ERD + Migrations)

> Dokumen ini berisi schema semua tabel core. Setiap tabel disertai migration siap pakai dan relasi Eloquent.

## Grup Tabel

1. **Core & Auth** — users, tenants, roles, sessions
2. **Catalog** — categories, courses, modules, lessons
3. **Learning** — enrollments, progress, assignments
4. **Assessment** — quizzes, questions, attempts, results
5. **Certificate** — certificates, templates, verifications
6. **Payment** — orders, payments, payment_attempts, webhook_events
7. **Corporate** — employees, positions, departments, learning_assignments
8. **OJT** — ojt_assignments, ojt_checklists, ojt_evidences, ojt_assessments
9. **Skill Matrix** — competencies, position_competencies, course_competencies, user_competencies
10. **Partner** — instructors, payouts, revenue_shares
11. **Analytics & Misc** — audit_logs, notifications, feature_flags

## Konvensi Schema

- Semua tabel pakai `id()` (BIGINT auto-increment) sebagai PK
- Multi-tenant tables wajib `tenant_id` (nullable kalau bisa global)
- Soft delete untuk semua tabel domain utama: `deleted_at`
- Timestamps wajib: `created_at`, `updated_at`
- Foreign key wajib `constrained()->cascadeOnDelete()` atau `nullOnDelete()`
- Index kolom yang sering di-filter: `tenant_id + status`, `user_id + status`
- Pakai `string` length 255 default; alasan tegas baru spesifik panjang

## 1. Core & Auth

### `tenants`

```php
Schema::create('tenants', function (Blueprint $table) {
    $table->id();
    $table->string('name');
    $table->string('slug')->unique();
    $table->string('subdomain')->nullable()->unique();
    $table->string('custom_domain')->nullable()->unique();
    $table->string('type');                              // b2b, partner, white_label
    $table->string('status')->default('active');         // active, suspended, trial
    $table->json('branding')->nullable();                // logo_url, primary_color, etc
    $table->json('settings')->nullable();                // feature flags, locale, etc
    $table->date('contract_start_at')->nullable();
    $table->date('contract_end_at')->nullable();
    $table->unsignedInteger('seat_quota')->default(0);   // berapa user max
    $table->timestamps();
    $table->softDeletes();

    $table->index(['type', 'status']);
});
```

### `users`

```php
Schema::create('users', function (Blueprint $table) {
    $table->id();
    $table->string('name');
    $table->string('email')->unique();
    $table->string('phone')->nullable();
    $table->timestamp('email_verified_at')->nullable();
    $table->string('password');
    $table->string('avatar_url')->nullable();
    $table->json('preferences')->nullable();             // locale, theme, notification_pref
    $table->timestamp('last_login_at')->nullable();
    $table->rememberToken();
    $table->timestamps();
    $table->softDeletes();
});
```

### `tenant_user` (many-to-many — user bisa di banyak tenant)

```php
Schema::create('tenant_user', function (Blueprint $table) {
    $table->id();
    $table->foreignId('tenant_id')->constrained()->cascadeOnDelete();
    $table->foreignId('user_id')->constrained()->cascadeOnDelete();
    $table->string('role');                              // primary role di tenant ini
    $table->string('status')->default('active');         // active, invited, inactive
    $table->timestamp('joined_at')->nullable();
    $table->timestamps();

    $table->unique(['tenant_id', 'user_id']);
});
```

### Tabel Spatie Permission

Pakai default Spatie migration dengan teams enabled:
- `permissions`
- `roles`
- `model_has_permissions`
- `model_has_roles` (dengan kolom `team_id` = tenant_id)
- `role_has_permissions`

## 2. Catalog

### `categories`

```php
Schema::create('categories', function (Blueprint $table) {
    $table->id();
    $table->string('name');
    $table->string('slug')->unique();
    $table->foreignId('parent_id')->nullable()->constrained('categories')->nullOnDelete();
    $table->string('icon')->nullable();
    $table->unsignedInteger('order')->default(0);
    $table->timestamps();
});
```

### `courses`

```php
Schema::create('courses', function (Blueprint $table) {
    $table->id();
    $table->foreignId('tenant_id')->nullable()->constrained()->cascadeOnDelete();
    $table->foreignId('category_id')->nullable()->constrained()->nullOnDelete();
    $table->foreignId('instructor_id')->nullable()->constrained('users')->nullOnDelete();
    
    $table->string('title');
    $table->string('slug')->unique();
    $table->text('description')->nullable();
    $table->string('cover_url')->nullable();
    $table->string('preview_video_url')->nullable();
    
    $table->string('level')->default('beginner');        // beginner, intermediate, advanced
    $table->string('language')->default('id');
    $table->unsignedInteger('duration_minutes')->default(0);
    
    $table->string('visibility')->default('public');     // public, private, tenant
    $table->string('status')->default('draft');          // draft, in_review, published, archived
    
    $table->unsignedBigInteger('price')->default(0);
    $table->unsignedBigInteger('discount_price')->nullable();
    $table->string('currency', 3)->default('IDR');
    
    $table->unsignedInteger('passing_grade')->default(70);
    $table->boolean('has_certificate')->default(true);
    $table->boolean('has_ojt')->default(false);
    
    $table->json('learning_objectives')->nullable();
    $table->json('requirements')->nullable();
    $table->json('target_audience')->nullable();
    
    $table->timestamp('published_at')->nullable();
    $table->timestamps();
    $table->softDeletes();
    
    $table->index(['tenant_id', 'status']);
    $table->index(['category_id', 'status']);
    $table->index(['visibility', 'status']);
});
```

### `modules`

```php
Schema::create('modules', function (Blueprint $table) {
    $table->id();
    $table->foreignId('course_id')->constrained()->cascadeOnDelete();
    $table->string('title');
    $table->text('description')->nullable();
    $table->unsignedInteger('order')->default(0);
    $table->timestamps();

    $table->index(['course_id', 'order']);
});
```

### `lessons`

```php
Schema::create('lessons', function (Blueprint $table) {
    $table->id();
    $table->foreignId('module_id')->constrained()->cascadeOnDelete();
    $table->string('title');
    $table->text('description')->nullable();
    
    $table->string('type');                              // video, document, quiz, assignment, scorm, h5p
    $table->string('content_url')->nullable();          // video URL, PDF URL, etc
    $table->json('content_meta')->nullable();           // video duration, page count, etc
    
    $table->unsignedInteger('order')->default(0);
    $table->unsignedInteger('duration_minutes')->default(0);
    
    $table->boolean('is_free_preview')->default(false);
    $table->boolean('is_mandatory')->default(true);
    
    $table->timestamps();

    $table->index(['module_id', 'order']);
});
```

## 3. Learning

### `enrollments`

```php
Schema::create('enrollments', function (Blueprint $table) {
    $table->id();
    $table->foreignId('tenant_id')->nullable()->constrained()->cascadeOnDelete();
    $table->foreignId('user_id')->constrained()->cascadeOnDelete();
    $table->foreignId('course_id')->constrained()->cascadeOnDelete();
    $table->foreignId('learning_path_id')->nullable()->constrained()->nullOnDelete();
    
    $table->string('source');                            // purchase, assigned, free
    $table->foreignId('order_id')->nullable()->constrained()->nullOnDelete();
    
    $table->string('status')->default('active');         // active, completed, expired, dropped
    $table->unsignedTinyInteger('progress_percent')->default(0);
    
    $table->timestamp('started_at')->nullable();
    $table->timestamp('completed_at')->nullable();
    $table->timestamp('expires_at')->nullable();
    
    $table->timestamps();

    $table->unique(['user_id', 'course_id']);
    $table->index(['tenant_id', 'status']);
    $table->index(['user_id', 'status']);
});
```

### `lesson_progress`

```php
Schema::create('lesson_progress', function (Blueprint $table) {
    $table->id();
    $table->foreignId('enrollment_id')->constrained()->cascadeOnDelete();
    $table->foreignId('lesson_id')->constrained()->cascadeOnDelete();
    
    $table->string('status')->default('not_started');   // not_started, in_progress, completed
    $table->unsignedInteger('watched_seconds')->default(0);
    $table->unsignedTinyInteger('progress_percent')->default(0);
    
    $table->timestamp('first_accessed_at')->nullable();
    $table->timestamp('completed_at')->nullable();
    $table->timestamp('last_accessed_at')->nullable();
    
    $table->timestamps();

    $table->unique(['enrollment_id', 'lesson_id']);
    $table->index(['enrollment_id', 'status']);
});
```

### `learning_paths`

```php
Schema::create('learning_paths', function (Blueprint $table) {
    $table->id();
    $table->foreignId('tenant_id')->nullable()->constrained()->cascadeOnDelete();
    $table->string('title');
    $table->string('slug');
    $table->text('description')->nullable();
    $table->string('cover_url')->nullable();
    $table->string('visibility')->default('tenant');     // public, tenant, position
    $table->string('status')->default('draft');
    $table->unsignedInteger('estimated_duration_hours')->default(0);
    $table->timestamps();
    $table->softDeletes();

    $table->index(['tenant_id', 'status']);
});
```

### `learning_path_items` (urutan course/quiz/OJT dalam learning path)

```php
Schema::create('learning_path_items', function (Blueprint $table) {
    $table->id();
    $table->foreignId('learning_path_id')->constrained()->cascadeOnDelete();
    $table->morphs('itemable');                          // Course, Quiz, OjtAssignment
    $table->unsignedInteger('order')->default(0);
    $table->boolean('is_mandatory')->default(true);
    $table->timestamps();

    $table->index(['learning_path_id', 'order']);
});
```

### `assignments` (tugas upload peserta — F-027)

```php
Schema::create('assignments', function (Blueprint $table) {
    $table->id();
    $table->foreignId('lesson_id')->constrained()->cascadeOnDelete();
    $table->string('title');
    $table->text('instructions')->nullable();
    $table->json('accepted_types')->nullable();          // pdf, docx, jpg, link
    $table->unsignedInteger('max_size_mb')->default(50);
    $table->timestamps();
});
```

### `assignment_submissions`

```php
Schema::create('assignment_submissions', function (Blueprint $table) {
    $table->id();
    $table->foreignId('assignment_id')->constrained()->cascadeOnDelete();
    $table->foreignId('user_id')->constrained()->cascadeOnDelete();
    $table->foreignId('enrollment_id')->constrained()->cascadeOnDelete();
    $table->string('file_url')->nullable();
    $table->text('notes')->nullable();
    $table->string('status')->default('submitted');     // submitted, graded, returned
    $table->unsignedInteger('score')->nullable();
    $table->text('reviewer_feedback')->nullable();
    $table->foreignId('reviewer_id')->nullable()->constrained('users')->nullOnDelete();
    $table->timestamp('graded_at')->nullable();
    $table->timestamps();

    $table->index(['user_id', 'status']);
});
```

## 4. Assessment

### `quizzes`

```php
Schema::create('quizzes', function (Blueprint $table) {
    $table->id();
    $table->foreignId('lesson_id')->nullable()->constrained()->cascadeOnDelete();
    $table->foreignId('course_id')->nullable()->constrained()->cascadeOnDelete();
    $table->string('title');
    $table->text('description')->nullable();
    $table->string('type')->default('quiz');            // quiz, final_assessment
    $table->unsignedInteger('time_limit_minutes')->nullable();
    $table->unsignedInteger('passing_grade')->default(70);
    $table->unsignedInteger('max_attempts')->default(3);
    $table->boolean('shuffle_questions')->default(true);
    $table->boolean('show_correct_answer')->default(false);
    $table->timestamps();
});
```

### `question_banks` (F-025)

```php
Schema::create('question_banks', function (Blueprint $table) {
    $table->id();
    $table->foreignId('tenant_id')->nullable()->constrained()->cascadeOnDelete();
    $table->string('name');
    $table->foreignId('category_id')->nullable()->constrained()->nullOnDelete();
    $table->string('difficulty')->default('medium');
    $table->timestamps();
});
```

### `questions`

```php
Schema::create('questions', function (Blueprint $table) {
    $table->id();
    $table->foreignId('question_bank_id')->nullable()->constrained()->cascadeOnDelete();
    $table->string('type');                              // multiple_choice, true_false, essay
    $table->text('content');
    $table->json('options')->nullable();                 // array of {id, text, is_correct}
    $table->text('explanation')->nullable();
    $table->string('difficulty')->default('medium');
    $table->unsignedInteger('points')->default(1);
    $table->timestamps();
});
```

### `quiz_questions` (pivot dengan ordering)

```php
Schema::create('quiz_questions', function (Blueprint $table) {
    $table->id();
    $table->foreignId('quiz_id')->constrained()->cascadeOnDelete();
    $table->foreignId('question_id')->constrained()->cascadeOnDelete();
    $table->unsignedInteger('order')->default(0);
    $table->timestamps();

    $table->unique(['quiz_id', 'question_id']);
});
```

### `quiz_attempts`

```php
Schema::create('quiz_attempts', function (Blueprint $table) {
    $table->id();
    $table->foreignId('user_id')->constrained()->cascadeOnDelete();
    $table->foreignId('quiz_id')->constrained()->cascadeOnDelete();
    $table->foreignId('enrollment_id')->nullable()->constrained()->nullOnDelete();
    $table->unsignedInteger('attempt_number')->default(1);
    $table->unsignedInteger('score')->nullable();
    $table->unsignedInteger('total_points')->default(0);
    $table->boolean('passed')->default(false);
    $table->timestamp('started_at');
    $table->timestamp('finished_at')->nullable();
    $table->timestamps();

    $table->index(['user_id', 'quiz_id']);
});
```

### `quiz_answers`

```php
Schema::create('quiz_answers', function (Blueprint $table) {
    $table->id();
    $table->foreignId('quiz_attempt_id')->constrained()->cascadeOnDelete();
    $table->foreignId('question_id')->constrained()->cascadeOnDelete();
    $table->json('answer');                              // array of selected option ids / text
    $table->boolean('is_correct')->nullable();
    $table->unsignedInteger('points_earned')->default(0);
    $table->timestamps();
});
```

## 5. Certificate

### `certificate_templates`

```php
Schema::create('certificate_templates', function (Blueprint $table) {
    $table->id();
    $table->foreignId('tenant_id')->nullable()->constrained()->cascadeOnDelete();
    $table->string('name');
    $table->string('background_url')->nullable();
    $table->json('layout');                              // posisi nama, course, tanggal, QR, signature
    $table->boolean('is_default')->default(false);
    $table->timestamps();
});
```

### `certificates`

```php
Schema::create('certificates', function (Blueprint $table) {
    $table->id();
    $table->foreignId('tenant_id')->nullable()->constrained()->cascadeOnDelete();
    $table->foreignId('user_id')->constrained()->cascadeOnDelete();
    $table->foreignId('course_id')->nullable()->constrained()->nullOnDelete();
    $table->foreignId('learning_path_id')->nullable()->constrained()->nullOnDelete();
    $table->foreignId('template_id')->nullable()->constrained('certificate_templates')->nullOnDelete();
    
    $table->string('certificate_number')->unique();      // LP-2026-0001-XXXX
    $table->string('verification_code')->unique();       // untuk QR scan
    $table->string('pdf_url')->nullable();
    
    $table->date('issued_at');
    $table->date('expires_at')->nullable();
    $table->string('status')->default('active');         // active, expired, revoked
    
    $table->json('metadata')->nullable();                // nama lengkap saat issue, dll
    
    $table->timestamps();

    $table->index(['user_id', 'status']);
    $table->index('verification_code');
});
```

## 6. Payment

### `orders`

```php
Schema::create('orders', function (Blueprint $table) {
    $table->id();
    $table->foreignId('tenant_id')->nullable()->constrained()->cascadeOnDelete();
    $table->foreignId('user_id')->constrained()->cascadeOnDelete();
    
    $table->string('order_number')->unique();            // LP-{tenant}-{ulid}
    $table->string('type');                              // course, subscription, b2b_contract, seat
    
    $table->unsignedBigInteger('subtotal');
    $table->unsignedBigInteger('discount')->default(0);
    $table->foreignId('voucher_id')->nullable()->constrained()->nullOnDelete();
    $table->unsignedBigInteger('total');
    $table->string('currency', 3)->default('IDR');
    
    $table->string('status')->default('pending');        // pending, paid, expired, cancelled, refunded
    
    $table->timestamp('expires_at')->nullable();
    $table->timestamp('paid_at')->nullable();
    
    $table->json('metadata')->nullable();
    
    $table->timestamps();
    $table->softDeletes();

    $table->index(['user_id', 'status']);
    $table->index(['tenant_id', 'status']);
    $table->index('order_number');
});
```

### `order_items`

```php
Schema::create('order_items', function (Blueprint $table) {
    $table->id();
    $table->foreignId('order_id')->constrained()->cascadeOnDelete();
    $table->morphs('purchasable');                       // Course, SubscriptionPlan, SeatPackage
    $table->string('name');                              // snapshot nama saat checkout
    $table->unsignedInteger('quantity')->default(1);
    $table->unsignedBigInteger('unit_price');
    $table->unsignedBigInteger('subtotal');
    $table->timestamps();
});
```

### `payments`

```php
Schema::create('payments', function (Blueprint $table) {
    $table->id();
    $table->foreignId('order_id')->constrained()->cascadeOnDelete();
    
    $table->string('gateway')->default('pakasir');       // pakasir, midtrans, manual_b2b
    $table->string('payment_method')->nullable();        // qris, bni_va, dll
    $table->string('payment_number')->nullable();        // QR string / VA number
    $table->string('payment_url')->nullable();
    
    $table->unsignedBigInteger('amount');
    $table->unsignedBigInteger('fee')->default(0);
    $table->unsignedBigInteger('total_payment');
    
    $table->string('status')->default('pending');        // pending, completed, expired, cancelled, failed
    $table->string('gateway_reference')->nullable();
    
    $table->json('raw_response')->nullable();
    
    $table->timestamp('expired_at')->nullable();
    $table->timestamp('completed_at')->nullable();
    
    $table->timestamps();

    $table->index(['order_id', 'status']);
    $table->index('gateway');
});
```

### `vouchers` (F-013)

```php
Schema::create('vouchers', function (Blueprint $table) {
    $table->id();
    $table->foreignId('tenant_id')->nullable()->constrained()->cascadeOnDelete();
    $table->string('code')->unique();
    $table->string('type');                              // percent, fixed
    $table->unsignedBigInteger('value');
    $table->unsignedBigInteger('max_discount')->nullable();
    $table->unsignedBigInteger('min_purchase')->default(0);
    $table->unsignedInteger('usage_limit')->nullable();
    $table->unsignedInteger('usage_count')->default(0);
    $table->timestamp('valid_from')->nullable();
    $table->timestamp('valid_until')->nullable();
    $table->json('applicable_courses')->nullable();
    $table->boolean('is_active')->default(true);
    $table->timestamps();

    $table->index(['code', 'is_active']);
});
```

### `webhook_events` (idempotency log)

```php
Schema::create('webhook_events', function (Blueprint $table) {
    $table->id();
    $table->string('provider');                          // pakasir, midtrans
    $table->string('event_type')->nullable();
    $table->string('idempotency_key')->unique();
    $table->json('payload');
    $table->json('headers')->nullable();
    $table->ipAddress('source_ip')->nullable();
    $table->timestamp('received_at');
    $table->timestamp('processed_at')->nullable();
    $table->string('result')->nullable();                // success, error
    $table->text('error_message')->nullable();
    $table->timestamps();

    $table->index(['provider', 'event_type']);
});
```

### `subscriptions` (B2C subscription — F-014)

```php
Schema::create('subscriptions', function (Blueprint $table) {
    $table->id();
    $table->foreignId('user_id')->constrained()->cascadeOnDelete();
    $table->foreignId('subscription_plan_id')->constrained()->cascadeOnDelete();
    $table->string('status')->default('active');         // active, expired, cancelled
    $table->date('starts_at');
    $table->date('ends_at');
    $table->date('next_billing_at')->nullable();
    $table->boolean('auto_renew')->default(true);
    $table->timestamps();

    $table->index(['user_id', 'status']);
});
```

### `subscription_plans`

```php
Schema::create('subscription_plans', function (Blueprint $table) {
    $table->id();
    $table->string('name');
    $table->string('slug')->unique();
    $table->string('audience');                          // b2c, b2b, partner
    $table->unsignedBigInteger('price');
    $table->string('billing_period');                    // monthly, yearly
    $table->unsignedInteger('seat_quota')->nullable();   // untuk B2B
    $table->json('features')->nullable();
    $table->boolean('is_active')->default(true);
    $table->timestamps();
});
```

## 7. Corporate

### `departments`

```php
Schema::create('departments', function (Blueprint $table) {
    $table->id();
    $table->foreignId('tenant_id')->constrained()->cascadeOnDelete();
    $table->foreignId('parent_id')->nullable()->constrained('departments')->nullOnDelete();
    $table->string('name');
    $table->string('code')->nullable();
    $table->timestamps();

    $table->index('tenant_id');
});
```

### `branches`

```php
Schema::create('branches', function (Blueprint $table) {
    $table->id();
    $table->foreignId('tenant_id')->constrained()->cascadeOnDelete();
    $table->string('name');
    $table->string('code')->nullable();
    $table->text('address')->nullable();
    $table->timestamps();

    $table->index('tenant_id');
});
```

### `positions` (jabatan)

```php
Schema::create('positions', function (Blueprint $table) {
    $table->id();
    $table->foreignId('tenant_id')->constrained()->cascadeOnDelete();
    $table->foreignId('department_id')->nullable()->constrained()->nullOnDelete();
    $table->string('name');
    $table->string('code')->nullable();
    $table->unsignedInteger('level')->default(1);
    $table->timestamps();

    $table->index('tenant_id');
});
```

### `employees`

```php
Schema::create('employees', function (Blueprint $table) {
    $table->id();
    $table->foreignId('tenant_id')->constrained()->cascadeOnDelete();
    $table->foreignId('user_id')->constrained()->cascadeOnDelete();
    $table->foreignId('position_id')->nullable()->constrained()->nullOnDelete();
    $table->foreignId('department_id')->nullable()->constrained()->nullOnDelete();
    $table->foreignId('branch_id')->nullable()->constrained()->nullOnDelete();
    $table->foreignId('supervisor_id')->nullable()->constrained('employees')->nullOnDelete();
    
    $table->string('employee_id')->nullable();          // NIK / NIP
    $table->date('hired_at')->nullable();
    $table->string('status')->default('active');         // active, inactive, resigned
    
    $table->timestamps();
    $table->softDeletes();

    $table->unique(['tenant_id', 'user_id']);
    $table->index(['tenant_id', 'status']);
});
```

### `learning_assignments` (assign training ke karyawan)

```php
Schema::create('learning_assignments', function (Blueprint $table) {
    $table->id();
    $table->foreignId('tenant_id')->constrained()->cascadeOnDelete();
    $table->foreignId('user_id')->constrained()->cascadeOnDelete();
    $table->morphs('assignable');                        // Course, LearningPath
    $table->foreignId('assigned_by')->constrained('users');
    $table->string('source');                            // manual, position_based, gap_analysis
    $table->boolean('is_mandatory')->default(true);
    $table->date('due_at')->nullable();
    $table->string('status')->default('pending');        // pending, in_progress, completed, overdue
    $table->timestamp('completed_at')->nullable();
    $table->timestamps();

    $table->index(['user_id', 'status']);
    $table->index(['tenant_id', 'status', 'due_at']);
});
```

## 8. OJT (On-the-Job Training)

### `ojt_assignments` (F-049)

```php
Schema::create('ojt_assignments', function (Blueprint $table) {
    $table->id();
    $table->foreignId('tenant_id')->constrained()->cascadeOnDelete();
    $table->foreignId('course_id')->nullable()->constrained()->nullOnDelete();
    $table->foreignId('learning_path_id')->nullable()->constrained()->nullOnDelete();
    $table->string('title');
    $table->text('description')->nullable();
    $table->unsignedInteger('duration_days')->default(7);
    $table->json('competencies')->nullable();           // array competency_id
    $table->timestamps();
});
```

### `ojt_checklists` (F-050)

```php
Schema::create('ojt_checklists', function (Blueprint $table) {
    $table->id();
    $table->foreignId('ojt_assignment_id')->constrained()->cascadeOnDelete();
    $table->string('title');
    $table->text('description')->nullable();
    $table->boolean('requires_evidence')->default(true);
    $table->unsignedInteger('weight')->default(1);
    $table->unsignedInteger('order')->default(0);
    $table->timestamps();

    $table->index(['ojt_assignment_id', 'order']);
});
```

### `ojt_submissions`

```php
Schema::create('ojt_submissions', function (Blueprint $table) {
    $table->id();
    $table->foreignId('tenant_id')->constrained()->cascadeOnDelete();
    $table->foreignId('user_id')->constrained()->cascadeOnDelete();
    $table->foreignId('ojt_assignment_id')->constrained()->cascadeOnDelete();
    $table->foreignId('enrollment_id')->nullable()->constrained()->nullOnDelete();
    $table->foreignId('supervisor_id')->nullable()->constrained('users')->nullOnDelete();
    
    $table->string('status')->default('draft');          // draft, submitted, needs_revision, passed, failed
    $table->timestamp('submitted_at')->nullable();
    $table->timestamp('assessed_at')->nullable();
    $table->unsignedInteger('final_score')->nullable();
    $table->text('supervisor_notes')->nullable();
    
    $table->timestamps();

    $table->index(['user_id', 'status']);
    $table->index(['supervisor_id', 'status']);
    $table->index(['tenant_id', 'status']);
});
```

### `ojt_checklist_items` (status per checklist per submission)

```php
Schema::create('ojt_checklist_items', function (Blueprint $table) {
    $table->id();
    $table->foreignId('ojt_submission_id')->constrained()->cascadeOnDelete();
    $table->foreignId('ojt_checklist_id')->constrained()->cascadeOnDelete();
    $table->boolean('is_completed')->default(false);
    $table->unsignedInteger('score')->nullable();
    $table->text('participant_notes')->nullable();
    $table->text('supervisor_notes')->nullable();
    $table->timestamps();

    $table->unique(['ojt_submission_id', 'ojt_checklist_id']);
});
```

### `ojt_evidences` (F-051)

```php
Schema::create('ojt_evidences', function (Blueprint $table) {
    $table->id();
    $table->foreignId('ojt_submission_id')->constrained()->cascadeOnDelete();
    $table->foreignId('ojt_checklist_id')->nullable()->constrained()->nullOnDelete();
    $table->string('type');                              // photo, video, document, note, link
    $table->string('file_url')->nullable();
    $table->text('description')->nullable();
    $table->json('metadata')->nullable();
    $table->timestamps();
});
```

### `ojt_comments` (F-055 — history komentar)

```php
Schema::create('ojt_comments', function (Blueprint $table) {
    $table->id();
    $table->foreignId('ojt_submission_id')->constrained()->cascadeOnDelete();
    $table->foreignId('user_id')->constrained()->cascadeOnDelete();
    $table->text('content');
    $table->string('action')->nullable();                // submit, request_revision, approve, reject
    $table->timestamps();

    $table->index('ojt_submission_id');
});
```

## 9. Skill Matrix (KILLER FEATURE)

### `competencies` (F-056)

```php
Schema::create('competencies', function (Blueprint $table) {
    $table->id();
    $table->foreignId('tenant_id')->nullable()->constrained()->cascadeOnDelete();
    $table->foreignId('parent_id')->nullable()->constrained('competencies')->nullOnDelete();
    $table->string('name');
    $table->string('code')->nullable();
    $table->string('category')->nullable();              // technical, behavioral, leadership
    $table->text('description')->nullable();
    $table->json('level_definitions')->nullable();       // {1: "Awareness", 2: "Basic", ...}
    $table->unsignedTinyInteger('max_level')->default(5);
    $table->timestamps();

    $table->index(['tenant_id', 'category']);
});
```

### `position_competencies` (F-057 — target per jabatan)

```php
Schema::create('position_competencies', function (Blueprint $table) {
    $table->id();
    $table->foreignId('position_id')->constrained()->cascadeOnDelete();
    $table->foreignId('competency_id')->constrained()->cascadeOnDelete();
    $table->unsignedTinyInteger('target_level');
    $table->boolean('is_mandatory')->default(true);
    $table->timestamps();

    $table->unique(['position_id', 'competency_id']);
});
```

### `course_competencies` (F-058 — course → kompetensi)

```php
Schema::create('course_competencies', function (Blueprint $table) {
    $table->id();
    $table->foreignId('course_id')->constrained()->cascadeOnDelete();
    $table->foreignId('competency_id')->constrained()->cascadeOnDelete();
    $table->unsignedInteger('weight')->default(100);     // bobot kontribusi 0-100
    $table->unsignedTinyInteger('target_level_after')->nullable();
    $table->timestamps();

    $table->unique(['course_id', 'competency_id']);
});
```

### `user_competencies` (F-060 — level aktual per user)

```php
Schema::create('user_competencies', function (Blueprint $table) {
    $table->id();
    $table->foreignId('tenant_id')->nullable()->constrained()->cascadeOnDelete();
    $table->foreignId('user_id')->constrained()->cascadeOnDelete();
    $table->foreignId('competency_id')->constrained()->cascadeOnDelete();
    
    $table->unsignedTinyInteger('actual_level')->default(0);
    $table->string('source');                            // course, assessment, ojt, certificate, manual
    $table->morphs('sourceable');                        // pointer ke record sumber
    
    $table->decimal('score', 5, 2)->nullable();
    $table->timestamp('achieved_at');
    $table->timestamp('expires_at')->nullable();
    
    $table->timestamps();

    $table->index(['user_id', 'competency_id']);
    $table->index(['tenant_id', 'user_id']);
});
```

### Catatan Skill Matrix

- `user_competencies` simpan **setiap event** yang berkontribusi ke kompetensi. Untuk dapat level aktual final, ambil **MAX** atau **latest** per (user_id, competency_id).
- View materialized atau cache hasil agregasi di `user_competency_profiles` (computed table):

```php
Schema::create('user_competency_profiles', function (Blueprint $table) {
    $table->id();
    $table->foreignId('user_id')->constrained()->cascadeOnDelete();
    $table->foreignId('competency_id')->constrained()->cascadeOnDelete();
    $table->unsignedTinyInteger('current_level');
    $table->unsignedTinyInteger('target_level')->nullable();
    $table->integer('gap')->nullable();                  // target - current
    $table->json('contributing_sources')->nullable();    // array of source records
    $table->timestamp('last_calculated_at');
    $table->timestamps();

    $table->unique(['user_id', 'competency_id']);
});
```

Recalculate via event listener saat ada `CourseCompleted`, `OjtApproved`, `CertificateIssued`.

## 10. Partner

### `instructor_profiles`

```php
Schema::create('instructor_profiles', function (Blueprint $table) {
    $table->id();
    $table->foreignId('user_id')->constrained()->cascadeOnDelete();
    $table->foreignId('partner_tenant_id')->nullable()->constrained('tenants')->nullOnDelete();
    $table->string('display_name');
    $table->text('bio')->nullable();
    $table->string('expertise')->nullable();
    $table->json('social_links')->nullable();
    $table->string('status')->default('pending');        // pending, approved, suspended
    $table->timestamp('approved_at')->nullable();
    $table->foreignId('approved_by')->nullable()->constrained('users');
    $table->decimal('revenue_share_percent', 5, 2)->default(70.00);
    $table->timestamps();
});
```

### `revenue_shares`

```php
Schema::create('revenue_shares', function (Blueprint $table) {
    $table->id();
    $table->foreignId('order_id')->constrained()->cascadeOnDelete();
    $table->foreignId('instructor_id')->constrained('users')->cascadeOnDelete();
    $table->foreignId('course_id')->nullable()->constrained()->nullOnDelete();
    $table->unsignedBigInteger('order_amount');
    $table->unsignedBigInteger('gateway_fee')->default(0);
    $table->unsignedBigInteger('net_amount');
    $table->decimal('share_percent', 5, 2);
    $table->unsignedBigInteger('instructor_share');
    $table->unsignedBigInteger('platform_share');
    $table->string('status')->default('locked');         // locked, available, paid
    $table->timestamp('available_at')->nullable();
    $table->foreignId('payout_id')->nullable()->constrained()->nullOnDelete();
    $table->timestamps();

    $table->index(['instructor_id', 'status']);
});
```

### `payouts`

```php
Schema::create('payouts', function (Blueprint $table) {
    $table->id();
    $table->foreignId('instructor_id')->constrained('users')->cascadeOnDelete();
    $table->string('payout_number')->unique();
    $table->unsignedBigInteger('amount');
    $table->string('status')->default('requested');      // requested, approved, transferred, rejected
    $table->string('bank_name')->nullable();
    $table->string('bank_account_number')->nullable();
    $table->string('bank_account_name')->nullable();
    $table->foreignId('approved_by')->nullable()->constrained('users');
    $table->timestamp('approved_at')->nullable();
    $table->timestamp('transferred_at')->nullable();
    $table->string('transfer_reference')->nullable();
    $table->text('notes')->nullable();
    $table->timestamps();

    $table->index(['instructor_id', 'status']);
});
```

## 11. Analytics & Misc

### `audit_logs` (F-007)

```php
Schema::create('audit_logs', function (Blueprint $table) {
    $table->id();
    $table->foreignId('tenant_id')->nullable()->constrained()->cascadeOnDelete();
    $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
    $table->string('action');                            // created, updated, deleted, approved
    $table->morphs('auditable');
    $table->json('old_values')->nullable();
    $table->json('new_values')->nullable();
    $table->ipAddress('ip_address')->nullable();
    $table->string('user_agent')->nullable();
    $table->timestamps();

    $table->index(['auditable_type', 'auditable_id']);
    $table->index(['tenant_id', 'created_at']);
});
```

### `notifications` (pakai built-in Laravel)

Pakai migration default `php artisan notifications:table`.

### `reviews` (F-016)

```php
Schema::create('reviews', function (Blueprint $table) {
    $table->id();
    $table->foreignId('user_id')->constrained()->cascadeOnDelete();
    $table->foreignId('course_id')->constrained()->cascadeOnDelete();
    $table->foreignId('enrollment_id')->constrained()->cascadeOnDelete();
    $table->unsignedTinyInteger('rating');               // 1-5
    $table->text('content')->nullable();
    $table->boolean('is_public')->default(true);
    $table->timestamps();

    $table->unique(['user_id', 'course_id']);
    $table->index(['course_id', 'is_public']);
});
```

### `support_tickets` (F-083)

```php
Schema::create('support_tickets', function (Blueprint $table) {
    $table->id();
    $table->foreignId('tenant_id')->nullable()->constrained()->cascadeOnDelete();
    $table->foreignId('user_id')->constrained()->cascadeOnDelete();
    $table->foreignId('assigned_to')->nullable()->constrained('users')->nullOnDelete();
    $table->string('ticket_number')->unique();
    $table->string('category');                          // login, payment, course, cert, bug
    $table->string('priority')->default('normal');       // low, normal, high, urgent
    $table->string('subject');
    $table->text('description');
    $table->string('status')->default('open');           // open, in_progress, resolved, closed
    $table->timestamp('resolved_at')->nullable();
    $table->timestamps();

    $table->index(['status', 'priority']);
});
```

### `feature_flags` (F-086)

```php
Schema::create('feature_flags', function (Blueprint $table) {
    $table->id();
    $table->string('key')->unique();
    $table->string('description')->nullable();
    $table->boolean('is_globally_enabled')->default(false);
    $table->json('enabled_tenants')->nullable();
    $table->json('enabled_plans')->nullable();
    $table->timestamps();
});
```

## ERD Visual (Hubungan Utama)

```
tenants ──┬── tenant_user ── users
          ├── courses (tenant_id nullable)
          ├── employees ── positions ── position_competencies ── competencies
          ├── departments
          └── branches

users ──┬── enrollments ── courses ── modules ── lessons
        ├── orders ── order_items ── payments
        ├── certificates
        ├── ojt_submissions ── ojt_evidences
        ├── user_competencies (skill matrix)
        ├── instructor_profile
        └── reviews

courses ──┬── modules ── lessons
          ├── quizzes ── quiz_questions ── questions
          ├── course_competencies ── competencies
          └── reviews
```

## Catatan Migration Order

Karena banyak FK, urutan migration penting. Saran urutan:

```
1.  create_users_table (default Laravel)
2.  create_password_reset_tokens_table
3.  create_sessions_table
4.  create_cache_table
5.  create_jobs_table
6.  create_notifications_table
7.  create_personal_access_tokens_table

8.  create_tenants_table
9.  create_tenant_user_table

10. create_permission_tables (Spatie)

11. create_categories_table
12. create_branches_table
13. create_departments_table
14. create_positions_table
15. create_competencies_table
16. create_position_competencies_table

17. create_courses_table
18. create_course_competencies_table
19. create_modules_table
20. create_lessons_table

21. create_quizzes_table
22. create_question_banks_table
23. create_questions_table
24. create_quiz_questions_table

25. create_employees_table
26. create_instructor_profiles_table

27. create_vouchers_table
28. create_subscription_plans_table
29. create_orders_table
30. create_order_items_table
31. create_payments_table
32. create_subscriptions_table
33. create_webhook_events_table

34. create_enrollments_table
35. create_lesson_progress_table
36. create_learning_paths_table
37. create_learning_path_items_table
38. create_learning_assignments_table

39. create_assignments_table
40. create_assignment_submissions_table

41. create_quiz_attempts_table
42. create_quiz_answers_table

43. create_certificate_templates_table
44. create_certificates_table

45. create_ojt_assignments_table
46. create_ojt_checklists_table
47. create_ojt_submissions_table
48. create_ojt_checklist_items_table
49. create_ojt_evidences_table
50. create_ojt_comments_table

51. create_user_competencies_table
52. create_user_competency_profiles_table

53. create_revenue_shares_table
54. create_payouts_table

55. create_reviews_table
56. create_support_tickets_table
57. create_audit_logs_table
58. create_feature_flags_table
```
