# 14 — Roadmap & Development Phases

> Breakdown urutan eksekusi dari **Fondasi → MVP B2C → MVP B2B → Killer Features → Scale**. Estimasi waktu asumsi 1 developer fulltime (atau setara). Adjust kalau ada tim.

---

## Filosofi Roadmap

1. **Jangan bikin semua 130 fitur sekaligus.** Mustahil dan akan jadi kode busuk.
2. **Validasi per-segmen dulu** sebelum lompat ke segmen lain. B2C MVP harus bisa demo dan jual sebelum mulai B2B.
3. **Killer feature (Skill Matrix) butuh fondasi B2B + OJT.** Jangan langsung bikin Skill Matrix — bangun dependency-nya dulu.
4. **AI features adalah enhancement, bukan core.** Tunda sampai data flow stabil.
5. **White Label dan Super Admin paling akhir.** Tidak ada gunanya white label kalau produk utama belum matang.

---

## Phase 0 — Fondasi (1–2 minggu)

**Goal**: Setup project, infrastruktur dasar, auth, multi-tenancy scaffolding, payment adapter.

### Deliverable
- [ ] Project Laravel 13 + Inertia + React + TS + Tailwind 4 + shadcn/ui terpasang
- [ ] PostgreSQL + Redis berjalan di local & staging
- [ ] CI/CD dasar (GitHub Actions: lint + test + deploy ke staging)
- [ ] Auth: login, register, forgot password, email verification (default Breeze + adjust)
- [ ] RBAC: Spatie Permission terpasang dengan teams mode (tenant-scoped)
- [ ] Multi-tenancy `tenant_id` di User + middleware `EnsureTenantContext`
- [ ] Workspace Switcher F-003 (kalau user terdaftar di >1 tenant)
- [ ] Payment Service adapter Pakasir (`PakasirGateway`, `PaymentManager`, webhook controller)
- [ ] Layouts: `AppLayout`, `AuthLayout`, `PublicLayout`
- [ ] Komponen reusable: `DataTable`, `PageHeader`, `EmptyState`, `ConfirmDialog`
- [ ] Locale Indonesia (`config/app.php` + Carbon)
- [ ] `Model::preventLazyLoading()` aktif di non-production
- [ ] Toast Sonner + flash session listener

### Migration yang harus ada
Lihat `04-database-schema.md` urutan 1–8 (tenants, users, tenant_user, roles, permissions, categories).

### Validasi Phase 0 selesai
- Bisa register user baru → terkirim verifikasi email
- Bisa login → masuk dashboard sesuai role
- Switch workspace antar-tenant (untuk user multi-tenant)
- Test Pakasir sandbox: bikin payment dummy → redirect ke Pakasir → simulate paid → webhook diterima → status `completed` di DB

### Risk
- Jangan tunda setup `preventLazyLoading` — sekali production tanpa ini, N+1 akan menyebar dan susah ditangkap belakangan.

---

## Phase 1 — B2C MVP (4–6 minggu)

**Goal**: Marketplace publik bisa transaksi end-to-end. Demo-able, sellable.

### Scope fitur (lihat backlog `15-feature-backlog.md`)
- F-020 Public Course Catalog
- F-021 Course Detail Page (preview, syllabus, instructor profile)
- F-022 Search & Filter (kategori, harga, level)
- F-023 Cart & Checkout
- F-024 Enrollment after Payment
- F-025 Learner Dashboard
- F-026 Course Player (video + materi)
- F-027 Progress Tracker per lesson
- F-028 Quiz Engine basic (multiple choice + true/false)
- F-029 Certificate auto-generate (PDF)
- F-030 Order History
- F-031 Profile + Avatar
- F-016 Review & Rating

### Modul tambahan
- Course Builder untuk Instructor (skeleton — F-110 Instructor onboarding belum, instructor di-seed manual dulu)
- Email transaksi: order placed, paid, enrollment, certificate ready

### Deliverable teknis
- [ ] Tabel: `categories`, `courses`, `modules`, `lessons`, `enrollments`, `lesson_progress`, `quizzes`, `questions`, `quiz_attempts`, `certificates`, `certificate_templates`, `orders`, `order_items`, `payments`, `reviews`
- [ ] Storage R2/S3 untuk video, thumbnail, attachment, certificate PDF
- [ ] Video upload pakai signed URL (langsung dari browser ke R2)
- [ ] Video player pakai `video.js` atau `plyr` (HLS untuk file >50MB)
- [ ] PDF certificate via Browsershot (HTML template)
- [ ] Order number generator: `LP-PUB-{date}-{random}`
- [ ] Webhook Pakasir → `ProcessPaidOrderJob` → create enrollment + send email
- [ ] Queue worker via Horizon untuk: email, certificate generation, video transcoding kalau pakai
- [ ] Public layout: header (logo + search + cart + login), footer
- [ ] Learner layout: sidebar dengan menu Dashboard / My Courses / Certificates / Orders / Profile

### Frontend pages (Inertia)
```
pages/
├── public/
│   ├── home.tsx
│   ├── catalog.tsx
│   ├── course-detail.tsx
│   ├── cart.tsx
│   └── checkout.tsx
├── learner/
│   ├── dashboard.tsx
│   ├── my-courses.tsx
│   ├── course-player.tsx     # punya child routes per lesson
│   ├── certificates.tsx
│   ├── orders.tsx
│   └── profile.tsx
└── auth/
    ├── login.tsx
    ├── register.tsx
    └── forgot-password.tsx
```

### Validasi Phase 1 selesai
- User publik (tanpa login) bisa browse katalog, lihat detail course
- User register → verifikasi email → checkout course → bayar via QRIS sandbox → enroll otomatis
- Buka course player, mark complete per lesson → progress 100% → quiz pass → cert auto-generate
- Download cert PDF
- Tulis review → muncul di course detail
- Order history menampilkan transaksi sebelumnya

### Acceptance criteria untuk launch
- 5 course dummy ter-seed dan playable
- Email transaksi sampai (Resend/Mailgun konfigurasi production)
- 1 instructor dummy bisa upload course via admin panel sederhana
- Test payment real di production dengan amount kecil (Rp 1.000)

---

## Phase 2 — Instructor Portal (3–4 minggu)

**Goal**: Instructor bisa self-onboard, upload course, tarik penghasilan.

### Scope fitur
- F-110 Instructor Registration
- F-111 Instructor Profile + Bank Account
- F-112 Course Submission Workflow (draft → review → publish)
- F-113 Course Editor (modules, lessons, attachment, quiz)
- F-114 Instructor Dashboard (penjualan, peserta, revenue)
- F-115 Revenue Share Calculation
- F-116 Payout Request (manual approval Super Admin)
- F-117 Instructor Analytics (engagement, completion rate)

### Deliverable teknis
- [ ] Tabel: `instructor_profiles`, `revenue_shares`, `payouts`
- [ ] Workflow state: `draft → submitted → in_review → published / rejected`
- [ ] Approval queue di Super Admin
- [ ] Revenue share: konfigurasi per-instructor atau global (default 70:30)
- [ ] Payout: instructor request → Super Admin verify → manual transfer + mark paid
- [ ] Instructor analytics: query agregat dari `enrollments`, `lesson_progress`, `quiz_attempts`, `reviews`

### Validasi Phase 2 selesai
- Calon instructor daftar lewat form → diverifikasi admin → role berubah jadi instructor
- Buat course baru → submit → admin approve → status `published`
- Course publish muncul di marketplace publik
- Setiap transaksi auto-create `revenue_share` row (instructor_amount + platform_fee)
- Instructor request payout → admin proses → status `paid` di tabel `payouts`

---

## Phase 3 — B2B Corporate MVP (5–7 minggu)

**Goal**: Tenant korporat bisa onboard, import karyawan, assign learning path, lihat compliance report.

### Scope fitur
- F-040 Corporate Tenant Onboarding
- F-041 Tenant Settings (logo, theme, domain)
- F-042 Employee Management (CRUD + bulk import CSV)
- F-043 Department / Branch / Position master
- F-044 Learning Path Builder
- F-045 Learning Assignment (assign path ke employee / department)
- F-046 Corporate Dashboard (completion rate per dept)
- F-047 B2B Invoice (manual order, Pakasir VA atau transfer manual)
- F-048 Compliance Report (export Excel/PDF)
- F-049 SCORM/xAPI Player (skip kalau tidak urgent — F-049 boleh defer ke Phase 5)

### Deliverable teknis
- [ ] Tabel: `tenants` (extend), `tenant_settings`, `departments`, `branches`, `positions`, `employees`, `learning_paths`, `learning_path_items`, `learning_assignments`
- [ ] Bulk import CSV dengan validasi + preview (pakai Maatwebsite/Excel)
- [ ] Tenant admin layout terpisah
- [ ] B2B order flow: manual create order → generate Pakasir payment link atau invoice manual → mark paid → activate subscription
- [ ] Subscription plan: per-seat per-bulan / lifetime
- [ ] Email notif assignment ke employee
- [ ] Export Excel pakai PhpSpreadsheet (atau Laravel Excel)

### Workflow B2B onboarding
1. Sales/Super Admin create tenant baru (form)
2. Tenant admin user di-invite via email
3. Tenant admin login → setup logo, set domain (optional CNAME)
4. Tenant admin bulk import karyawan via CSV (kolom: NIP, nama, email, dept, branch, position)
5. Tenant admin bikin learning path: pilih course → urutkan → set deadline
6. Assign path ke employee/department
7. Employee terima email + login di-tenant URL → lihat assignment
8. Track progress di dashboard

### Validasi Phase 3 selesai
- Bikin tenant baru `pt-contoh` → assign tenant admin
- Tenant admin import 50 karyawan dari CSV
- Bikin learning path "Onboarding Karyawan Baru" berisi 5 course
- Assign path ke department "HRD"
- Employee HRD login → lihat assignment → mulai kursus
- Tenant admin lihat dashboard: completion rate per dept

---

## Phase 4 — OJT Module (3–4 minggu)

**Goal**: On-the-Job Training assessment dengan checklist + evidence upload + supervisor approval.

### Scope fitur (lihat `09-flow-ojt.md`)
- F-060 OJT Checklist Template Builder
- F-061 OJT Assignment ke Trainee
- F-062 Trainee Submit Evidence (foto/video/dokumen)
- F-063 Supervisor Review (approve/revise/reject)
- F-064 OJT Comment Thread
- F-065 OJT Score → Skill Matrix link
- F-066 OJT Progress Dashboard

### Deliverable teknis
- [ ] Tabel: `ojt_assignments`, `ojt_checklists`, `ojt_checklist_items`, `ojt_submissions`, `ojt_evidences`, `ojt_comments`
- [ ] Storage path: `{tenant_id}/ojt/{assignment_id}/{user_id}/{filename}`
- [ ] Polymorphic comment (bisa di-extend untuk modul lain)
- [ ] State machine submission: `draft → submitted → revised → approved / rejected`
- [ ] Notif real-time (queued mail + database notification) ke supervisor saat trainee submit, ke trainee saat supervisor review

### Validasi Phase 4 selesai
- HR/Tenant admin bikin checklist OJT "Magang Account Officer" dengan 10 item
- Assign ke 3 trainee dengan deadline 30 hari
- Trainee submit evidence per item (foto + caption)
- Supervisor approve sebagian, request revisi sebagian, reject sebagian
- Score akhir tercatat → masuk ke profil kompetensi trainee

---

## Phase 5 — Skill Matrix Engine (KILLER FEATURE — 4–6 minggu)

**Goal**: Engine kompetensi yang menghubungkan position requirement, training, OJT, dan assessment ke skill gap analysis.

### Scope fitur (lihat `10-flow-skill-matrix.md`)
- F-080 Competency Master Data
- F-081 Position-Competency Mapping (target level per position)
- F-082 Course-Competency Mapping (course X membangun kompetensi Y level Z)
- F-083 User Competency Profile (current level per user)
- F-084 Skill Gap Analysis (target vs current)
- F-085 Training Recommendation (auto-suggest course untuk closing gap)
- F-086 Skill Matrix Dashboard (matrix view per department)
- F-087 Competency Assessment (formal & informal)

### Deliverable teknis
- [ ] Tabel: `competencies`, `position_competencies`, `course_competencies`, `user_competencies`, `user_competency_profiles`
- [ ] Assessment-to-level conversion engine (rule-based: quiz score → level)
- [ ] Skill gap calculator (job: `RecomputeUserCompetencyJob`)
- [ ] Recommendation engine basic (filter course yang punya course_competency matching skill gap)
- [ ] Matrix view: pivot table di frontend (TanStack Table) — kolom = competency, baris = employee, cell = level

### Validasi Phase 5 selesai
- Master 20 competency (e.g., "Analisis Kredit Lv.1-5", "Komunikasi Lv.1-5")
- Position "Account Officer" punya target: Analisis Kredit Lv.3, Komunikasi Lv.4
- Course "Dasar Analisis Kredit" mapping ke Analisis Kredit Lv.2
- Trainee A: profile menunjukkan Analisis Kredit Lv.1 → gap = 2 level
- Sistem suggest course yang bisa naikkan ke Lv.3
- Tenant admin lihat matrix Account Officer department: 15 orang, 6 competency → visual gap heatmap

---

## Phase 6 — AI Features Tier 1 (3–4 minggu)

**Goal**: Tiga AI feature dengan ROI tertinggi.

### Scope (lihat `12-flow-ai-features.md`)
- AI-001 AI Quiz Generator (instructor input materi → output 10 soal MCQ)
- AI-005 AI Tutor (chat dalam course player, RAG dari materi course)
- AI-012 AI Skill Gap Analyzer (narrative report + recommended path)

### Deliverable teknis
- [ ] `AIManager` + provider (Anthropic SDK)
- [ ] pgvector extension + embedding storage untuk RAG
- [ ] Ingest pipeline: lesson content → chunk → embed → store
- [ ] Guardrail: max input length, prompt injection check, output schema validation, human review flag untuk output formal
- [ ] Cost tracking per-tenant + monthly budget cap

### Validasi Phase 6 selesai
- Instructor klik "Generate Quiz" → AI output 10 soal MCQ → instructor edit/approve → soal masuk question bank
- Learner buka course → klik "Tanya AI" → ketik pertanyaan → AI jawab dengan referensi ke lesson tertentu
- Tenant admin lihat skill gap report → AI narrative "Department HRD lemah di kompetensi X, rekomendasi: ..."

---

## Phase 7 — Scale & Polish (ongoing)

### Operational hardening
- [ ] Monitoring: Sentry / Bugsnag
- [ ] Logs aggregation: Logtail / Papertrail
- [ ] Database backup automation
- [ ] Performance: query log analysis, add index sesuai pattern access
- [ ] Caching layer: response cache untuk public catalog
- [ ] CDN: Cloudflare di depan R2

### Fitur lanjutan (prioritas turun)
- F-049 SCORM/xAPI Player (kalau klien minta)
- F-017 Referral system
- F-018 Gamification (badge, leaderboard, point)
- F-019 Community discussion forum
- F-070 White Label (custom domain per-tenant + theme override)
- F-090–F-100 Super Admin tooling
- AI Tier 2: AI Content Reviewer, AI Personalized Learning Path, AI Coaching, AI Cert Verifier
- Mobile App (Flutter — pakai existing API)

---

## Estimasi Total (Solo Dev)

| Phase | Durasi | Cumulative |
|---|---|---|
| Phase 0 — Fondasi | 1–2 minggu | 2 minggu |
| Phase 1 — B2C MVP | 4–6 minggu | 8 minggu |
| Phase 2 — Instructor Portal | 3–4 minggu | 12 minggu |
| Phase 3 — B2B Corporate MVP | 5–7 minggu | 19 minggu |
| Phase 4 — OJT Module | 3–4 minggu | 23 minggu |
| Phase 5 — Skill Matrix | 4–6 minggu | 29 minggu |
| Phase 6 — AI Tier 1 | 3–4 minggu | 33 minggu |
| **Total ke "feature complete" core** | | **~7–8 bulan** |
| Phase 7 — Scale & polish | ongoing | — |

> Realistic untuk solo dev fulltime. Kalau ada partner backend/frontend, bisa parallel Phase 1 + Phase 2, dan Phase 3 + Phase 4.

---

## Dependency Map

```
Phase 0 (Fondasi)
   │
   ├──> Phase 1 (B2C MVP) ────────> Phase 2 (Instructor Portal)
   │       │                              │
   │       └──> Phase 6 (AI Tier 1) ──────┘  ← butuh course data jalan
   │
   └──> Phase 3 (B2B Corporate) ──> Phase 4 (OJT) ──> Phase 5 (Skill Matrix)
                                                            │
                                                            └──> AI Skill Gap (subset Phase 6)
```

**Tidak boleh skip:**
- Phase 0 → Phase 1: butuh auth, payment, layout dasar
- Phase 1 → Phase 2: butuh course schema + enrollment flow jalan
- Phase 3 → Phase 4: butuh tenant + employee + position
- Phase 4 → Phase 5: OJT score adalah salah satu input ke user_competencies
- Phase 5 → AI Skill Gap: butuh skill matrix data lengkap

**Bisa parallel:**
- Phase 1 & Phase 3 (kalau punya 2 dev) — schema mostly independent
- Phase 2 setelah Phase 1 minggu ke-3 (course schema sudah stabil)

---

## Milestone Checkpoint

### Milestone 1 — End of Phase 1 (8 minggu)
**Demo**: Marketplace publik dengan 10 course berbayar. Real transaction. → siap pitch ke calon instructor & angel investor.

### Milestone 2 — End of Phase 3 (19 minggu)
**Demo**: Onboard 1 tenant korporat real (bisa SME kecil dulu, 20-50 karyawan). Tracking learning path completion. → bukti B2B GTM bekerja.

### Milestone 3 — End of Phase 5 (29 minggu)
**Demo**: Skill Matrix end-to-end dengan tenant pilot. Generate skill gap report. → diferensiator vs kompetitor (Udemy Business, Coursera for Business hanya jualan course, tidak punya engine kompetensi).

### Milestone 4 — End of Phase 6 (33 minggu)
**Demo**: AI Quiz Generator + AI Tutor + AI Skill Gap Analyzer running. → product-led growth: instructor productivity boost, learner engagement boost.

---

## Decision Logs (yang harus dijawab di setiap phase)

### Sebelum Phase 1
- [ ] Mau pakai HLS streaming untuk video, atau direct MP4 (lebih simple)?
- [ ] Tenant_id nullable untuk B2C (course publik), atau bikin tenant khusus `LearnPath Public`?
- [ ] Domain marketplace publik: subdomain (e.g., `app.learnpath.id`) atau apex?

### Sebelum Phase 3
- [ ] Pricing B2B: per-seat / per-bulan / lifetime? Atau hybrid?
- [ ] Custom domain CNAME pakai cara apa (Cloudflare for SaaS, Caddy on-the-fly cert)?
- [ ] SSO (SAML/OIDC) kapan dibutuhkan? Defer ke Phase 7?

### Sebelum Phase 5
- [ ] Level scale standar (1–5 atau 1–4)?
- [ ] Bahasa competency: Indonesia, English, atau bilingual?
- [ ] Assessment-to-level mapping: rule-based saja atau bisa custom per-tenant?

### Sebelum Phase 6
- [ ] Provider AI default (Anthropic Claude, OpenAI, atau both)?
- [ ] Cost cap per-tenant: hard cutoff atau soft warning?
- [ ] Output formal (cert, evaluasi resmi) — wajib human review atau optional?

---

## Anti-Pattern (jangan dilakukan)

1. ❌ **Bikin White Label dulu** — overengineering, belum ada tenant yang minta
2. ❌ **Multi-database tenancy** — operational overhead besar, untuk 10–100 tenant cukup shared schema
3. ❌ **AI features dulu sebelum course flow stabil** — AI tanpa data adalah hype kosong
4. ❌ **Mobile app dulu sebelum web** — web bisa di-mobile-browse, native bisa nanti
5. ❌ **Custom video player engine** — pakai video.js atau plyr
6. ❌ **Pakai SCORM untuk semua course** — SCORM rumit, mahal authoring tool, defer kalau klien tidak minta
7. ❌ **Bikin gamification leaderboard di Phase 1** — distraksi, bikin di Phase 7

---

## Next

Lanjut ke `15-feature-backlog.md` untuk daftar lengkap 130 fitur dengan status & prioritas.
