# 15 — Feature Backlog (130 Features)

> Daftar referensi 130 fitur LearnPath, dikelompokkan per modul. Setiap fitur punya **ID**, **prioritas**, dan **phase mapping** (lihat `14-roadmap-phases.md`).

---

## Legenda

- **Prioritas**: `P0` (must have MVP) · `P1` (high) · `P2` (medium) · `P3` (nice to have)
- **Phase**: 0 = Fondasi, 1 = B2C MVP, 2 = Instructor Portal, 3 = B2B Corporate, 4 = OJT, 5 = Skill Matrix, 6 = AI Tier 1, 7 = Scale
- **Status**: 📋 backlog · 🚧 in progress · ✅ done · ⏸️ deferred

---

## Modul 1 — Core Platform (F-001 — F-019)

Fondasi yang dipakai semua segmen.

| ID | Fitur | Prio | Phase | Status | Catatan |
|---|---|---|---|---|---|
| F-001 | Multi-tenant Architecture | P0 | 0 | 📋 | Single DB, kolom tenant_id |
| F-002 | RBAC (Spatie Permission teams) | P0 | 0 | 📋 | Role tenant-scoped |
| F-003 | Workspace Switcher | P0 | 0 | 📋 | Untuk user multi-tenant |
| F-004 | Authentication (Login/Register) | P0 | 0 | 📋 | Inertia + session |
| F-005 | Email Verification | P0 | 0 | 📋 | Default Laravel |
| F-006 | Forgot Password | P0 | 0 | 📋 | Default Laravel |
| F-007 | User Profile Edit | P0 | 1 | 📋 | Avatar, bio, nomor HP |
| F-008 | Avatar Upload | P0 | 1 | 📋 | Storage R2 |
| F-009 | Notification Center | P1 | 3 | 📋 | Database + email channel |
| F-010 | Audit Log | P1 | 3 | 📋 | spatie/laravel-activitylog |
| F-011 | Feature Flag | P2 | 7 | 📋 | Per-tenant toggle |
| F-012 | Soft Delete + Restore | P0 | 0 | 📋 | All domain tables |
| F-013 | Search Engine (Meilisearch/Typesense) | P2 | 7 | ⏸️ | Defer, pakai LIKE dulu |
| F-014 | Subscription Management | P1 | 3 | 📋 | Manual handle (Pakasir tidak punya recurring) |
| F-015 | Settings (per-tenant) | P1 | 3 | 📋 | Logo, theme, domain, locale |
| F-016 | Review & Rating | P0 | 1 | 📋 | Course review |
| F-017 | Referral Program | P3 | 7 | ⏸️ | Defer |
| F-018 | Gamification (Badge, Point, Leaderboard) | P3 | 7 | ⏸️ | Defer |
| F-019 | Community Forum | P3 | 7 | ⏸️ | Defer |

---

## Modul 2 — B2C Marketplace (F-020 — F-039)

Marketplace publik untuk learner B2C.

| ID | Fitur | Prio | Phase | Status | Catatan |
|---|---|---|---|---|---|
| F-020 | Public Course Catalog | P0 | 1 | 📋 | Index page, pagination |
| F-021 | Course Detail Page | P0 | 1 | 📋 | Preview, syllabus, instructor |
| F-022 | Search & Filter Course | P0 | 1 | 📋 | Kategori, level, harga, rating |
| F-023 | Cart & Checkout | P0 | 1 | 📋 | Single-item checkout MVP |
| F-024 | Enrollment Auto after Payment | P0 | 1 | 📋 | Job dari webhook |
| F-025 | Learner Dashboard | P0 | 1 | 📋 | List enrolled course + progress |
| F-026 | Course Player | P0 | 1 | 📋 | Video + materi, side nav |
| F-027 | Progress Tracker per Lesson | P0 | 1 | 📋 | Auto mark on video complete |
| F-028 | Quiz Engine (MCQ + True/False) | P0 | 1 | 📋 | Basic |
| F-029 | Certificate Auto-Generate | P0 | 1 | 📋 | PDF via Browsershot |
| F-030 | Order History | P0 | 1 | 📋 | List + detail |
| F-031 | Wishlist | P2 | 7 | ⏸️ | Defer |
| F-032 | Coupon / Voucher | P1 | 7 | 📋 | Tabel voucher sudah ada |
| F-033 | Multi-currency | P3 | 7 | ⏸️ | IDR only dulu |
| F-034 | Recommendation (based on history) | P2 | 7 | ⏸️ | Rule-based dulu |
| F-035 | Bundle Course | P2 | 7 | ⏸️ | Defer |
| F-036 | Subscription Plan (B2C all-access) | P2 | 7 | ⏸️ | Defer |
| F-037 | Gift Course | P3 | 7 | ⏸️ | Defer |
| F-038 | Cart Abandonment Reminder | P2 | 7 | ⏸️ | Defer |
| F-039 | Newsletter Signup | P2 | 7 | ⏸️ | Defer |

---

## Modul 3 — Corporate LMS / B2B (F-040 — F-059)

Tenant korporat onboarding & management.

| ID | Fitur | Prio | Phase | Status | Catatan |
|---|---|---|---|---|---|
| F-040 | Corporate Tenant Onboarding | P0 | 3 | 📋 | Form by Super Admin atau self-signup |
| F-041 | Tenant Settings (logo, theme, domain) | P0 | 3 | 📋 | |
| F-042 | Employee Management (CRUD) | P0 | 3 | 📋 | |
| F-043 | Bulk Import Employee via CSV | P0 | 3 | 📋 | Maatwebsite/Excel |
| F-044 | Department / Branch / Position Master | P0 | 3 | 📋 | |
| F-045 | Learning Path Builder | P0 | 3 | 📋 | Drag-drop urutan course |
| F-046 | Learning Assignment (path → employee/dept) | P0 | 3 | 📋 | |
| F-047 | Corporate Dashboard | P0 | 3 | 📋 | Completion rate per dept |
| F-048 | B2B Invoice (manual) | P0 | 3 | 📋 | Generate PDF |
| F-049 | Compliance Report Export (Excel/PDF) | P0 | 3 | 📋 | |
| F-050 | SCORM/xAPI Player | P2 | 7 | ⏸️ | Defer kecuali klien minta |
| F-051 | SSO (SAML/OIDC) | P2 | 7 | ⏸️ | Defer |
| F-052 | Company-specific Branding | P1 | 3 | 📋 | Subset white label |
| F-053 | Deadline Reminder Email | P1 | 3 | 📋 | Cron job |
| F-054 | Reassignment (failed → retry) | P1 | 3 | 📋 | |
| F-055 | Exemption (skip course tertentu) | P2 | 7 | ⏸️ | Defer |
| F-056 | Manager Approval Workflow | P2 | 7 | ⏸️ | Defer |
| F-057 | Cost Center / Budget Tracking | P2 | 7 | ⏸️ | Defer |
| F-058 | Multi-language UI (per-tenant) | P2 | 7 | ⏸️ | Defer, ID/EN only |
| F-059 | Corporate API Access | P2 | 7 | ⏸️ | Defer |

---

## Modul 4 — OJT Module (F-060 — F-079)

On-the-Job Training assessment.

| ID | Fitur | Prio | Phase | Status | Catatan |
|---|---|---|---|---|---|
| F-060 | OJT Checklist Template Builder | P0 | 4 | 📋 | |
| F-061 | OJT Assignment ke Trainee | P0 | 4 | 📋 | |
| F-062 | Trainee Submit Evidence | P0 | 4 | 📋 | Foto/video/dokumen |
| F-063 | Supervisor Review (approve/revise/reject) | P0 | 4 | 📋 | |
| F-064 | OJT Comment Thread (polymorphic) | P0 | 4 | 📋 | |
| F-065 | OJT Score → Skill Matrix | P0 | 4–5 | 📋 | Cross-module |
| F-066 | OJT Progress Dashboard | P0 | 4 | 📋 | Per trainee, per checklist |
| F-067 | Multi-supervisor (kolaborasi) | P1 | 4 | 📋 | |
| F-068 | OJT Mentor Matching | P2 | 7 | ⏸️ | Defer |
| F-069 | OJT Mobile-Friendly Upload | P1 | 4 | 📋 | Camera direct upload |
| F-070 | OJT Geo-stamp Evidence | P2 | 7 | ⏸️ | Defer (GPS pada upload) |
| F-071 | OJT Time-stamp Validation | P1 | 4 | 📋 | EXIF check |
| F-072 | OJT Report Export | P1 | 4 | 📋 | Excel per trainee |
| F-073 | OJT Bulk Approval | P2 | 7 | ⏸️ | Defer |
| F-074 | OJT Template Marketplace (share antar tenant) | P3 | 7 | ⏸️ | Defer |
| F-075 | OJT Mandatory Training Pre-req | P1 | 4 | 📋 | Trainee harus complete course X dulu |
| F-076 | OJT Auto-fail on Deadline | P1 | 4 | 📋 | Job daily |
| F-077 | OJT Reassignment | P1 | 4 | 📋 | |
| F-078 | OJT Audit Log | P0 | 4 | 📋 | Lewat F-010 |
| F-079 | OJT Certificate (kalau passed) | P1 | 4 | 📋 | Cert khusus OJT |

---

## Modul 5 — Skill Matrix (F-080 — F-099) — KILLER FEATURE

Engine kompetensi.

| ID | Fitur | Prio | Phase | Status | Catatan |
|---|---|---|---|---|---|
| F-080 | Competency Master Data | P0 | 5 | 📋 | Nama, kategori, level scale |
| F-081 | Position-Competency Mapping | P0 | 5 | 📋 | Target level per posisi |
| F-082 | Course-Competency Mapping | P0 | 5 | 📋 | Course X → competency Y Lv.Z |
| F-083 | User Competency Profile | P0 | 5 | 📋 | Current level per user |
| F-084 | Skill Gap Analysis | P0 | 5 | 📋 | Target vs current |
| F-085 | Training Recommendation | P0 | 5 | 📋 | Auto-suggest course closing gap |
| F-086 | Skill Matrix Dashboard (pivot view) | P0 | 5 | 📋 | Heatmap per dept |
| F-087 | Formal Assessment | P0 | 5 | 📋 | Quiz score → level |
| F-088 | Informal Assessment (self / peer / supervisor) | P1 | 5 | 📋 | |
| F-089 | Assessment History Log | P0 | 5 | 📋 | |
| F-090 | Competency Decay / Expiry | P2 | 7 | ⏸️ | Defer |
| F-091 | Competency Hierarchy / Tree | P1 | 5 | 📋 | Parent-child |
| F-092 | Cross-mapping (multi-position) | P1 | 5 | 📋 | |
| F-093 | Bulk Assessment Import | P1 | 5 | 📋 | |
| F-094 | Skill Matrix Export | P1 | 5 | 📋 | Excel/PDF |
| F-095 | Career Path Visualization | P2 | 7 | ⏸️ | Defer |
| F-096 | Succession Planning | P3 | 7 | ⏸️ | Defer |
| F-097 | 360 Feedback | P2 | 7 | ⏸️ | Defer |
| F-098 | Competency Library (industry template) | P2 | 7 | ⏸️ | Defer |
| F-099 | Skill Matrix API Public | P2 | 7 | ⏸️ | Defer |

---

## Modul 6 — Instructor & Partner (F-100 — F-119)

Instructor portal & revenue sharing.

| ID | Fitur | Prio | Phase | Status | Catatan |
|---|---|---|---|---|---|
| F-100 | Instructor Registration | P0 | 2 | 📋 | Self-signup form |
| F-101 | Instructor Profile + Bank Account | P0 | 2 | 📋 | |
| F-102 | Course Submission Workflow | P0 | 2 | 📋 | draft → review → publish |
| F-103 | Course Editor (modules/lessons/quiz) | P0 | 2 | 📋 | |
| F-104 | Video Upload (signed URL ke R2) | P0 | 1 | 📋 | Browser → R2 direct |
| F-105 | Instructor Dashboard | P0 | 2 | 📋 | Penjualan, peserta, revenue |
| F-106 | Revenue Share Calculation | P0 | 2 | 📋 | Auto-create per transaksi |
| F-107 | Payout Request | P0 | 2 | 📋 | Manual approval admin |
| F-108 | Instructor Analytics | P1 | 2 | 📋 | Engagement, completion |
| F-109 | Instructor Notification | P1 | 2 | 📋 | Enrollment, review, payout |
| F-110 | Co-Instructor (multi-author) | P2 | 7 | ⏸️ | Defer |
| F-111 | Instructor Coupon Generator | P2 | 7 | ⏸️ | Defer |
| F-112 | Instructor Tiering | P2 | 7 | ⏸️ | Defer (bronze/silver/gold) |
| F-113 | Partner Onboarding (B2B instructor agency) | P2 | 7 | ⏸️ | Defer |
| F-114 | Course Versioning | P1 | 7 | 📋 | Snapshot saat publish |
| F-115 | Course Preview (instructor self-test) | P0 | 2 | 📋 | |
| F-116 | Bulk Course Action | P2 | 7 | ⏸️ | Defer |
| F-117 | Instructor Q&A Inbox | P1 | 7 | 📋 | Reply learner question |
| F-118 | Instructor Review Response | P1 | 7 | 📋 | Reply ke learner review |
| F-119 | Instructor Payout History | P0 | 2 | 📋 | |

---

## Modul 7 — White Label & Super Admin (F-120 — F-130)

Platform owner control.

| ID | Fitur | Prio | Phase | Status | Catatan |
|---|---|---|---|---|---|
| F-120 | Super Admin Dashboard | P0 | 3 | 📋 | GMV, tenant count, active user |
| F-121 | Tenant Management | P0 | 3 | 📋 | CRUD + suspend |
| F-122 | Course Moderation Queue | P0 | 2 | 📋 | Approve submitted course |
| F-123 | Instructor Verification | P0 | 2 | 📋 | KYC docs |
| F-124 | Payout Processing | P0 | 2 | 📋 | Verify + mark paid |
| F-125 | Platform Settings (global) | P0 | 0 | 📋 | Default revenue share, fee |
| F-126 | White Label (custom domain + theme) | P2 | 7 | ⏸️ | Defer |
| F-127 | Refund Management | P1 | 1 | 📋 | Manual (Pakasir no refund API) |
| F-128 | Dispute Resolution | P2 | 7 | ⏸️ | Defer |
| F-129 | Platform Health Monitoring | P1 | 0 | 📋 | Lewat Sentry/Logtail |
| F-130 | Global Announcement | P2 | 7 | ⏸️ | Defer |

---

## Statistik Backlog

### By Priority
| Priority | Count |
|---|---|
| P0 (must have MVP) | 51 |
| P1 (high) | 29 |
| P2 (medium) | 33 |
| P3 (nice to have) | 17 |
| **Total** | **130** |

### By Phase
| Phase | Count |
|---|---|
| Phase 0 (Fondasi) | 9 |
| Phase 1 (B2C MVP) | 14 |
| Phase 2 (Instructor) | 12 |
| Phase 3 (B2B Corporate) | 16 |
| Phase 4 (OJT) | 12 |
| Phase 5 (Skill Matrix) | 13 |
| Phase 6 (AI Tier 1) | 3 (lihat dok terpisah) |
| Phase 7 (Scale) | 51 |
| **Total** | **130** |

### By Status
| Status | Count |
|---|---|
| 📋 Backlog | 99 |
| ⏸️ Deferred | 31 |
| 🚧 In Progress | 0 |
| ✅ Done | 0 |

---

## AI Features (34) — Lihat `12-flow-ai-features.md`

AI features di-handle terpisah di doc `12-flow-ai-features.md` karena cross-cutting concern. ID prefix `AI-001` sampai `AI-034`.

**Tier 1 (Phase 6, P0)**:
- AI-001 AI Quiz Generator
- AI-005 AI Tutor (chat in player)
- AI-012 AI Skill Gap Analyzer

**Tier 2 (Phase 7, P1)**:
- AI-002 AI Content Outline Generator
- AI-003 AI Question Bank Expander
- AI-006 AI Lesson Summary
- AI-013 AI Career Path Recommender

**Tier 3 (deferred)**:
- AI Coaching, AI Cert Verifier, AI Plagiarism Check, dst.

---

## Cara Pakai Backlog Ini

1. **Pre-implementation**: Buka ID fitur, cek apakah ada link ke flow doc (07–12). Baca flow doc dulu sebelum mulai coding.
2. **Selama development**: Update status di sini (📋 → 🚧 → ✅).
3. **Sprint planning**: Filter by Phase + Priority. Phase saat ini, P0 dulu, P1 kalau ada bandwidth.
4. **Scope creep guard**: Kalau klien minta fitur, cek dulu ID-nya. Kalau P2/P3 atau phase masih jauh, push back: "Ini ada di backlog F-XXX, prioritas medium, kita masuk dulu yang P0 — boleh saya jadwalkan ulang Q3?"

---

## Update Log Backlog

Backlog ini di-version control. Setiap perubahan prioritas atau scope, commit dengan format:

```
backlog: [F-XXX] change priority P2 → P1 (reason: ...)
backlog: add F-131 — Mobile push notification (Phase 7)
backlog: defer F-049 SCORM to Phase 7 (no client request)
```

---

## End of Documentation

> Doc 01–15 sudah lengkap. Mulai dengan `README.md` → `01-overview.md` untuk onboarding. Untuk Claude Code: baca semua doc di urutan ini sebelum mulai generate code, terutama `02-tech-stack.md` (konvensi penamaan) + `05-eager-loading-conventions.md` (mandatory) + `13-ui-ux-conventions.md` (komponen pattern).
