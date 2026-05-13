# 01 — Overview Produk LearnPath

## Visi

LearnPath adalah platform pembelajaran terintegrasi yang menggabungkan **marketplace publik (B2C)**, **LMS korporat (B2B)**, **portal partner (B2B2C)**, dan **white label** dalam satu produk SaaS multi-tenant. Pembeda utamanya adalah **Skill Matrix Engine** yang menghubungkan setiap aktivitas belajar dengan peta kompetensi aktual karyawan.

## Empat Segmen

### B2C — Marketplace Publik
Individu membeli course satuan atau berlangganan paket. Mengakuisisi user end-consumer, jadi sumber rating, review, dan traffic organik.

### B2B — Corporate LMS
Perusahaan beli paket seat untuk training karyawan. Punya OJT module, Skill Matrix, dan compliance reporting. Ini segmen dengan kontrak terbesar dan retensi terlama.

### Partner — Instructor & Lembaga Training
Trainer individu atau lembaga training upload course mereka. Revenue share dengan LearnPath. Jadi supply konten marketplace dan B2B.

### White Label
Lembaga atau perusahaan besar yang ingin punya "academy mereka sendiri" dengan branding penuh, domain custom, dan sertifikat berlabel mereka.

## Modul Utama (130 fitur, 11 grup)

| Modul | Fitur ID | Esensi |
|-------|----------|--------|
| Core Platform | F-001…F-008 | Auth, multi-tenant, RBAC, notification, audit |
| B2C Marketplace | F-009…F-019 | Catalog, checkout, subscription, review |
| Learning Engine | F-020…F-032 | Course builder, video, quiz, learning path, SCORM, H5P |
| Certificate Engine | F-033…F-036 | Cert dengan QR, verifikasi publik, expiry, template |
| Corporate LMS | F-037…F-048 | Tenant dashboard, employee management, compliance |
| OJT Module | F-049…F-055 | Penilaian praktik kerja, rubric, evidence, approval |
| Skill Matrix | F-056…F-063 | Kompetensi, gap analysis, training recommendation |
| Instructor/Partner | F-064…F-072 | Registration, revenue share, payout |
| White Label | F-073…F-077 | Tenant branding, custom domain, custom certs |
| Super Admin | F-078…F-089 | Platform dashboard, support, plans, API, SSO |
| Analytics | F-090…F-096 | Funnel, completion, revenue, tenant report |
| AI Features | F-097…F-130 | Course builder, tutor, skill gap, content quality |

Detail per fitur ada di `15-feature-backlog.md`.

## Role Utama

| Role | Segmen | Bisa Apa |
|------|--------|----------|
| **Visitor** | Public | Browse catalog, lihat free preview |
| **Peserta** | B2C / B2B | Beli course, belajar, OJT, dapat sertifikat |
| **Instructor** | Partner | Upload course, lihat dashboard penjualan, request payout |
| **Partner Admin** | Partner | Kelola instructor & course di lembaga partner |
| **HR / Admin Tenant** | B2B | Kelola karyawan, assign training, lihat compliance |
| **Supervisor** | B2B | Nilai OJT, approve, follow-up tim |
| **Manager** | B2B | Lihat report tim, skill gap divisi |
| **Reviewer** | Internal/Partner | Review kualitas course sebelum publish |
| **Support** | Internal | Handle ticket dari semua segmen |
| **Finance** | Internal | Manage transaksi, refund, payout |
| **Super Admin** | Internal | Akses semua, konfigurasi platform |

Satu user bisa punya **multiple role** (F-002 — Single Account Multi Role). Workspace Switcher (F-003) memilih konteks aktif.

## Lima Flow Bisnis Inti

Detail flow ada di file `07-…` sampai `11-…`, tapi peta singkat:

1. **B2C Buy & Learn** (`07-flow-b2c.md`)
2. **B2B Sales → Onboarding → Delivery** (`08-flow-b2b-corporate.md`)
3. **OJT Assessment** (`09-flow-ojt.md`)
4. **Skill Matrix Update** (`10-flow-skill-matrix.md`)
5. **Partner Revenue Share** (`11-flow-partner.md`)

## Killer Feature: Skill Matrix Engine

Yang membedakan LearnPath dari Udemy, Skill Academy, atau LMS biasa adalah **Skill Matrix Engine**. Setiap nilai assessment, OJT, dan sertifikat otomatis dikonversi menjadi level kompetensi aktual karyawan. HR bisa membandingkan dengan target kompetensi jabatan untuk dapat gap analysis dan rekomendasi training.

Ini bukan fitur MVP — butuh data dari course completion + assessment + OJT yang sudah jalan. Tapi semua arsitektur dirancang supaya skill matrix bisa dipasang tanpa refactor besar di kemudian hari.

## Apa yang TIDAK Dibangun di MVP

Supaya jelas batas scope MVP:

- **Tidak ada native recurring billing** — subscription pakai cron + invoice baru tiap periode
- **Tidak ada split payment** — revenue share dihitung dan dibayar manual via dashboard admin
- **Tidak ada SCORM dulu** — H5P opsional, fokus video + PDF + quiz native
- **Tidak ada live class** — integrasi Zoom belakangan
- **AI features bertahap** — mulai dari yang ROI-nya jelas: quiz generator + tutor RAG + skill gap analyzer
