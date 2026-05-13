# LearnPath — Dokumentasi Sistem

> Platform LMS multi-tenant untuk B2C marketplace, B2B corporate training, partner instructor, dan white label, dengan AI features sebagai value-add layer.

## Entry Point untuk Claude Code

Dokumen ini adalah **single source of truth** untuk membangun LearnPath. Baca file dengan urutan berikut sesuai kebutuhan:

| File | Untuk Apa | Kapan Dibaca |
|------|-----------|--------------|
| `01-overview.md` | Visi produk, segmen, modul utama | Pertama kali kerja di repo |
| `02-tech-stack.md` | Stack, konvensi penulisan kode, struktur folder | Sebelum coding fitur baru |
| `03-architecture.md` | Multi-tenant strategy, RBAC, layer arsitektur | Sebelum bikin modul/feature |
| `04-database-schema.md` | ERD + migration semua tabel core | Bikin migration / model baru |
| `05-eager-loading-conventions.md` | Wajib baca — pattern anti N+1 | Setiap bikin controller / query |
| `06-payment-pakasir.md` | Integrasi payment gateway Pakasir | Kerja di modul payment |
| `07-flow-b2c.md` | Flow lengkap B2C marketplace | Build fitur B2C |
| `08-flow-b2b-corporate.md` | Flow B2B + Corporate LMS | Build fitur B2B |
| `09-flow-ojt.md` | Flow On-the-Job Training | Build OJT module |
| `10-flow-skill-matrix.md` | Flow Skill Matrix Engine (killer feature) | Build skill matrix |
| `11-flow-partner.md` | Flow partner + revenue share | Build partner module |
| `12-flow-ai-features.md` | AI features + guardrails | Build AI integration |
| `13-ui-ux-conventions.md` | shadcn/ui, DataTable, Sonner, page structure | Bikin halaman baru |
| `14-roadmap-phases.md` | Roadmap MVP → Scale, sprint breakdown | Planning |
| `15-feature-backlog.md` | 130 fitur lengkap dengan ID & prioritas | Reference fitur |

## Stack Singkat

- **Backend:** Laravel 13 (PHP 8.3+) + PHP Attributes
- **Frontend:** React 19 + Inertia.js + TypeScript
- **Styling:** Tailwind CSS 4 + shadcn/ui
- **Database:** PostgreSQL (recommended) atau MySQL 8.0+
- **Payment:** Pakasir (QRIS + Virtual Account)
- **Storage:** S3-compatible / Cloudflare R2
- **Video:** Cloudflare Stream / Mux
- **Email:** Resend / Brevo
- **Queue:** Redis + Laravel Horizon
- **Search:** Meilisearch (saat catalog membesar)
- **AI:** OpenAI / Anthropic / Gemini + pgvector untuk RAG

## Prinsip Pengembangan

1. **Konvensi > konfigurasi.** Ikuti pattern yang sudah ada di `02-tech-stack.md` dan `05-eager-loading-conventions.md`.
2. **Eager loading wajib.** Jangan pernah lazy load. `Model::preventLazyLoading()` aktif di non-production.
3. **Inertia page terpisah per CRUD.** Tidak pakai modal untuk form besar.
4. **Validasi pakai Form Request.** Pesan error dalam Bahasa Indonesia.
5. **Multi-tenant aware.** Setiap query yang berkaitan dengan data tenant wajib di-scope.
6. **Payment lewat abstraction.** Jangan call Pakasir API langsung dari controller — selalu lewat `PaymentManager`.
7. **AI grounded.** Output AI harus punya sumber referensi dan human review untuk output formal.

## Quick Commands

```bash
# Setup awal
composer install
npm install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed

# Dev mode
composer run dev   # menjalankan php artisan serve + npm run dev + queue worker

# Testing
php artisan test
npm run lint
npm run types
```
