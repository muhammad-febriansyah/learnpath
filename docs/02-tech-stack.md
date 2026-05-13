# 02 — Tech Stack & Konvensi

## Stack Lengkap

### Backend
- **PHP 8.3+**
- **Laravel 13** (dengan PHP Attributes untuk model configuration)
- **PostgreSQL 16** (preferred) atau MySQL 8.0+
- **Redis** untuk cache, queue, session
- **Laravel Horizon** untuk queue monitoring
- **Laravel Scout** + Meilisearch (untuk search)
- **Spatie Laravel Permission** untuk RBAC
- **Spatie Laravel Multitenancy** (alternatif: stancl/tenancy)
- **Laravel Sanctum** untuk SPA auth + API token

### Frontend
- **React 19**
- **Inertia.js** (Laravel adapter)
- **TypeScript 5.5+**
- **Tailwind CSS 4**
- **shadcn/ui** sebagai component library
- **TanStack Table** untuk DataTable (sudah include di shadcn/ui DataTable)
- **Lucide React** untuk icon
- **Sonner** untuk toast notifications
- **React Hook Form** + **Zod** untuk form validation di frontend
- **Recharts** untuk grafik analytics

### Infrastructure
- **Storage:** Cloudflare R2 atau S3
- **Video Hosting:** Cloudflare Stream / Mux
- **Email:** Resend (preferred) atau Brevo
- **WhatsApp:** Official WhatsApp Business API via BSP resmi
- **Payment:** Pakasir (QRIS + 9 Virtual Account)
- **AI:** OpenAI / Anthropic Claude / Google Gemini API
- **Vector DB:** pgvector (pakai Postgres yang sama) — fallback ke Pinecone kalau scale besar
- **Document Parser:** Unstructured atau Azure Document Intelligence
- **Speech-to-Text:** Whisper API atau Cloudflare Stream captions
- **Monitoring:** Sentry (error) + LangSmith (AI observability)
- **Analytics:** PostHog + GA4

## Struktur Folder

```
app/
├── Console/
│   └── Commands/
├── Enums/                              # Semua enum di sini, bukan di Model
│   ├── PaymentStatus.php
│   ├── EnrollmentStatus.php
│   └── ...
├── Http/
│   ├── Controllers/
│   │   ├── B2C/                        # Group per segmen
│   │   ├── B2B/
│   │   ├── Partner/
│   │   ├── Admin/                      # Super Admin
│   │   └── Webhooks/
│   ├── Middleware/
│   │   ├── EnsureTenantContext.php
│   │   └── EnsureWorkspaceRole.php
│   ├── Requests/                       # Form Request, validasi pakai ini
│   └── Resources/                      # API Resource untuk Inertia props
├── Models/                             # Eloquent Models
├── Policies/                           # Authorization policies
├── Providers/
├── Services/
│   ├── Payment/
│   │   ├── Contracts/
│   │   ├── DTOs/
│   │   ├── Enums/
│   │   ├── Exceptions/
│   │   ├── Gateways/                   # PakasirGateway, MidtransGateway
│   │   └── PaymentManager.php
│   ├── Learning/
│   │   ├── ProgressTracker.php
│   │   ├── EnrollmentService.php
│   │   └── CertificateIssuer.php
│   ├── SkillMatrix/
│   │   ├── CompetencyCalculator.php
│   │   └── GapAnalyzer.php
│   ├── OJT/
│   │   ├── OjtWorkflow.php
│   │   └── EvidenceManager.php
│   └── AI/
│       ├── Providers/                  # OpenAIProvider, AnthropicProvider
│       ├── RAG/
│       └── AIManager.php
├── Actions/                            # Single-purpose action classes
│   ├── EnrollUserAction.php
│   ├── IssueCertificateAction.php
│   └── ...
├── Jobs/                               # Queued jobs
├── Listeners/
├── Notifications/
└── Observers/

resources/
├── js/
│   ├── components/
│   │   ├── ui/                         # shadcn components
│   │   ├── data-table/                 # generic DataTable wrapper
│   │   ├── forms/                      # form helpers
│   │   └── layouts/
│   ├── hooks/
│   ├── lib/
│   │   ├── utils.ts
│   │   └── formatters.ts
│   ├── pages/
│   │   ├── b2c/
│   │   ├── b2b/
│   │   ├── partner/
│   │   ├── admin/
│   │   └── auth/
│   ├── types/                          # TypeScript types
│   │   ├── models.d.ts
│   │   ├── inertia.d.ts
│   │   └── index.d.ts
│   └── app.tsx
├── css/
│   └── app.css
└── views/
    └── app.blade.php

routes/
├── web.php                              # Inertia routes
├── api.php                              # API routes (untuk mobile/integrasi)
├── webhooks.php                         # webhook routes (Pakasir, dll)
├── b2c.php
├── b2b.php
├── partner.php
└── admin.php
```

## Konvensi Penamaan

### PHP / Laravel

- **Model**: PascalCase singular — `Course`, `Enrollment`, `OjtSubmission`
- **Controller**: PascalCase suffix `Controller` — `CourseController`, `B2C/CheckoutController`
- **Action**: PascalCase suffix `Action` — `EnrollUserAction`
- **Service**: PascalCase suffix `Service` (atau deskriptif) — `EnrollmentService`, `ProgressTracker`
- **Enum**: PascalCase singular — `PaymentStatus`, `OjtStatus`
- **Migration**: snake_case standar Laravel — `2025_05_14_120000_create_courses_table.php`
- **Database table**: snake_case plural — `courses`, `enrollments`, `ojt_submissions`
- **Pivot table**: snake_case alphabetical singular — `course_user`, `competency_user`
- **Column**: snake_case — `created_at`, `passing_grade`
- **Foreign key**: `{singular_table}_id` — `course_id`, `tenant_id`
- **Route name**: dot notation — `courses.index`, `b2c.checkout.store`
- **Inertia page**: kebab-case folder + kebab-case file — `b2c/courses/index.tsx`

### TypeScript / React

- **Component file**: kebab-case — `course-card.tsx`, `enrollment-status-badge.tsx`
- **Component name**: PascalCase — `CourseCard`, `EnrollmentStatusBadge`
- **Page file**: kebab-case — `pages/b2c/courses/index.tsx`
- **Hook**: camelCase prefix `use` — `useDataTable`, `useFilters`
- **Type/Interface**: PascalCase — `Course`, `Enrollment`, `PageProps<T>`
- **Constant**: SCREAMING_SNAKE_CASE — `MAX_FILE_SIZE`
- **Utility function**: camelCase — `formatCurrency`, `parseDate`

## Konvensi Inertia Page

Setiap page wajib punya struktur:

```tsx
// resources/js/pages/b2c/courses/index.tsx
import { Head } from '@inertiajs/react';
import AppLayout from '@/components/layouts/app-layout';
import { DataTable } from '@/components/data-table/data-table';
import { columns } from './columns';
import type { PageProps, Course } from '@/types';

interface Props extends PageProps {
  courses: {
    data: Course[];
    links: PaginationLinks;
    meta: PaginationMeta;
  };
  filters: { search?: string; category?: string };
}

export default function CoursesIndex({ courses, filters }: Props) {
  return (
    <AppLayout>
      <Head title="Katalog Kursus" />
      
      <DataTable
        columns={columns}
        data={courses.data}
        meta={courses.meta}
        filters={filters}
      />
    </AppLayout>
  );
}
```

Wajib:
- `<Head>` untuk page title
- Layout wrapper sesuai segmen (`AppLayout`, `AdminLayout`, `PartnerLayout`)
- Props punya tipe TypeScript
- Tabel pakai `DataTable` generic dari shadcn

## Konvensi Controller

### Index
```php
public function index(Request $request)
{
    $courses = Course::query()
        ->with(['category:id,name', 'instructor:id,name'])
        ->withCount('enrollments')
        ->when($request->search, fn ($q, $s) => $q->where('title', 'ilike', "%{$s}%"))
        ->when($request->category, fn ($q, $c) => $q->where('category_id', $c))
        ->latest()
        ->paginate(15)
        ->withQueryString();

    return Inertia::render('b2c/courses/index', [
        'courses' => CourseResource::collection($courses),
        'filters' => $request->only(['search', 'category']),
    ]);
}
```

### Store / Update
- Wajib Form Request: `StoreCourseRequest`, `UpdateCourseRequest`
- Tidak boleh `$request->all()` — pakai `$request->validated()`
- Wrap dalam DB transaction kalau ada multi-table write
- Redirect ke index/show dengan `Sonner` toast via flash session

```php
public function store(StoreCourseRequest $request)
{
    $course = DB::transaction(function () use ($request) {
        return Course::create($request->validated());
    });

    return redirect()
        ->route('courses.show', $course)
        ->with('success', 'Kursus berhasil dibuat.');
}
```

### Destroy
- Soft delete by default (semua model penting pakai `SoftDeletes`)
- Konfirmasi dialog di frontend (shadcn `AlertDialog`)

## Aturan Form

- **Tidak ada modal untuk form besar.** Form CRUD selalu di halaman terpisah (`/courses/create`, `/courses/{id}/edit`)
- Modal cuma untuk: konfirmasi delete, quick action sederhana (assign user ke role), filter advance
- Validasi backend pakai Form Request
- Validasi frontend (opsional, untuk UX) pakai Zod + React Hook Form
- Pesan error wajib Bahasa Indonesia (resources/lang/id/validation.php)

## Aturan Notifikasi

- Toast pakai `Sonner` — `toast.success()`, `toast.error()`, `toast.info()`
- Flash session dari Laravel di-render otomatis via root `app.tsx`
- Bahasa Indonesia, kalimat pendek
- Untuk error validation, biarkan di field error (jangan toast)

## Aturan Date & Currency

```typescript
// lib/formatters.ts
export const formatCurrency = (amount: number): string =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);

export const formatDate = (date: string): string =>
  new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(new Date(date));

export const formatDateTime = (date: string): string =>
  new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(date));
```

```php
// Backend selalu kembalikan ISO 8601, frontend yang format
'created_at' => $this->created_at->toIso8601String(),
```

## Aturan File Storage

- Semua upload masuk ke disk `r2` atau `s3` (tidak ke `public`)
- Struktur path: `{tenant_id}/{module}/{user_id}/{filename}` — selalu prefix tenant untuk isolasi
- File rahasia (evidence OJT, SOP tenant) pakai signed URL temporary
- File public (cover course, avatar) pakai CDN URL langsung
- Validasi mime type + max size di Form Request

```php
// StoreEvidenceRequest.php
'file' => ['required', 'file', 'mimes:pdf,jpg,jpeg,png,mp4', 'max:51200'], // 50MB
```

## Aturan AI

- AI call selalu lewat `AIManager`, bukan langsung pakai SDK provider
- Setiap response AI yang formal wajib disimpan dengan `prompt_hash`, `model`, `temperature`, dan `raw_response`
- AI output yang berdampak formal (cert validation, skill gap, learning path recommendation) wajib `human_reviewed_at`
- Tutor RAG wajib tampilkan source citation dengan `source_url` atau `document_page`

Detail di `12-flow-ai-features.md`.
