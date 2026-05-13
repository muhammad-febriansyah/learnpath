import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    BadgeCheck,
    BookOpen,
    Bot,
    BriefcaseBusiness,
    ChartNoAxesCombined,
    Check,
    CirclePlay,
    MessageSquareText,
    Sparkles,
    Star,
} from 'lucide-react';
import { dashboard, login, register } from '@/routes';

type WelcomeProps = {
    canRegister?: boolean;
};

const partnerLogos = [
    'TokoAja',
    'Nimbus',
    'Pintaria',
    'Sintra',
    'Binar',
    'Kunci',
];

const features = [
    {
        icon: BookOpen,
        title: 'Roadmap belajar yang runtut',
        description:
            'Kurikulum dibagi per milestone supaya siswa tahu apa yang dipelajari, kenapa penting, dan target akhirnya.',
    },
    {
        icon: Bot,
        title: 'AI tutor 24/7',
        description:
            'Pendamping belajar selalu aktif untuk menjelaskan konsep sulit, memberi ringkasan, dan memecah tugas besar.',
    },
    {
        icon: ChartNoAxesCombined,
        title: 'Progress yang terukur',
        description:
            'Setiap modul punya indikator capaian, streak, dan rekomendasi langkah berikutnya agar ritme belajar tetap terjaga.',
    },
];

const learningSteps = [
    'Pilih jalur karier yang ingin dicapai dan ukur level awal.',
    'Ikuti roadmap mingguan dengan video, latihan, dan proyek.',
    'Gunakan AI tutor saat buntu dan review progres lewat dashboard pribadi.',
];

const courseTracks = [
    'Frontend Engineer',
    'Data & AI',
    'UI/UX Designer',
    'Product Management',
];

const metrics = [
    { value: '8.4K+', label: 'siswa aktif belajar tiap bulan' },
    { value: '76%', label: 'tingkat penyelesaian jalur belajar' },
    { value: '14', label: 'mitra industri verifikasi sertifikat' },
];

const testimonials = [
    {
        name: 'Rifqi Andika',
        role: 'Frontend Developer, Surabaya',
        quote: 'Roadmap-nya jelas. Saya tidak lagi bingung harus mulai dari mana dan progresnya terasa setiap minggu.',
    },
    {
        name: 'Maya Anggraini',
        role: 'Data Analyst, Bandung',
        quote: 'AI tutor sangat membantu saat stuck. Jawabannya cepat dan konteksnya nyambung dengan materi kursus.',
    },
    {
        name: 'Kirana Putri',
        role: 'Product Designer, Jakarta',
        quote: 'Desain platform ini rapi dan terasa premium. Belajar jadi jauh lebih enak dibanding course library biasa.',
    },
];

const pricingPlans = [
    {
        name: 'Basic',
        price: 'Rp149rb',
        suffix: '/bulan',
        description: 'Untuk mulai belajar dengan roadmap terstruktur.',
        features: [
            'Akses semua modul dasar',
            'Quiz dan progress tracker',
            'Komunitas diskusi',
        ],
        highlighted: false,
    },
    {
        name: 'Pro',
        price: 'Rp299rb',
        suffix: '/bulan',
        description: 'Paket paling lengkap untuk akselerasi karier.',
        features: [
            'Semua fitur Basic',
            'AI tutor 24/7',
            'Project review dan sertifikat',
        ],
        highlighted: true,
    },
    {
        name: 'Team',
        price: 'Custom',
        suffix: '',
        description: 'Untuk cohort internal, sekolah, atau perusahaan.',
        features: [
            'Dashboard admin',
            'Pelaporan tim',
            'Kelas privat dan onboarding',
        ],
        highlighted: false,
    },
];

const faqs = [
    {
        question: 'Apakah platform ini cocok untuk pemula?',
        answer: 'Ya. Setiap jalur dimulai dari fondasi dan bergerak naik dengan milestone yang jelas.',
    },
    {
        question: 'Apakah ada sertifikat?',
        answer: 'Ada. Sertifikat diterbitkan ketika modul dan proyek akhir selesai, lalu bisa dibagikan ke profil profesional.',
    },
    {
        question: 'Apakah bisa dipakai perusahaan atau bootcamp?',
        answer: 'Bisa. Paket Team menyiapkan dashboard admin, monitoring cohort, dan pelaporan progres belajar.',
    },
];

export default function Welcome({ canRegister = true }: WelcomeProps) {
    const { auth } = usePage().props;

    return (
        <>
            <Head title="Learnpath" />

            <div className="min-h-screen bg-[var(--color-surface)] text-slate-900">
                <header className="sticky top-0 z-40 border-b border-brand-100/80 bg-white/80 backdrop-blur-xl">
                    <div className="mx-auto flex h-20 max-w-7xl items-center gap-6 px-5 lg:px-8">
                        <Link
                            href={auth.user ? dashboard() : '/'}
                            className="flex items-center gap-3"
                        >
                            <div className="grid size-11 place-items-center rounded-2xl bg-brand-600 text-white shadow-[0_18px_38px_-20px_rgba(18,35,125,0.85)]">
                                <LearnpathMark className="size-6" />
                            </div>
                            <div>
                                <div className="text-lg font-extrabold tracking-tight">
                                    Learnpath
                                </div>
                                <div className="text-[11px] tracking-[0.22em] text-brand-500 uppercase">
                                    Structured Learning OS
                                </div>
                            </div>
                        </Link>

                        <nav className="hidden flex-1 items-center justify-center lg:flex">
                            <div className="flex items-center gap-1 rounded-full border border-brand-100 bg-white px-2 py-1.5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
                                {[
                                    ['#fitur', 'Fitur'],
                                    ['#cara-kerja', 'Cara Kerja'],
                                    ['#jalur', 'Jalur'],
                                    ['#harga', 'Harga'],
                                    ['#faq', 'FAQ'],
                                ].map(([href, label]) => (
                                    <a
                                        key={href}
                                        href={href}
                                        className="rounded-full px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-brand-50 hover:text-brand-700"
                                    >
                                        {label}
                                    </a>
                                ))}
                            </div>
                        </nav>

                        <div className="ml-auto flex items-center gap-3">
                            {auth.user ? (
                                <Link
                                    href={dashboard()}
                                    className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_18px_34px_-20px_rgba(18,35,125,0.85)] transition hover:bg-brand-700"
                                >
                                    Buka dashboard
                                    <ArrowRight className="size-4" />
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href={login()}
                                        className="hidden rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-brand-50 hover:text-brand-700 sm:inline-flex"
                                    >
                                        Masuk
                                    </Link>
                                    {canRegister && (
                                        <Link
                                            href={register()}
                                            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_18px_34px_-20px_rgba(18,35,125,0.85)] transition hover:bg-brand-700"
                                        >
                                            Mulai gratis
                                            <ArrowRight className="size-4" />
                                        </Link>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                </header>

                <main>
                    <section className="relative overflow-hidden">
                        <div className="absolute top-0 -left-24 size-[28rem] rounded-full bg-brand-100/80 blur-3xl" />
                        <div className="absolute top-10 right-0 size-[34rem] rounded-full bg-cyan-100/70 blur-3xl" />

                        <div className="relative mx-auto grid max-w-7xl gap-16 px-5 pt-18 pb-24 lg:grid-cols-[1.08fr_0.92fr] lg:px-8 lg:pt-28 lg:pb-32">
                            <div className="max-w-2xl">
                                <div className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white px-3 py-1.5 text-[11px] font-bold tracking-[0.18em] text-brand-700 uppercase">
                                    <Sparkles className="size-3.5" />
                                    AI tutor 24/7 kini aktif di semua jalur
                                </div>

                                <h1 className="mt-6 text-[2.8rem] leading-none font-extrabold tracking-tight text-balance text-slate-950 sm:text-[3.65rem] lg:text-[4.35rem]">
                                    Belajar lebih terarah, tumbuh lebih cepat.
                                </h1>

                                <p className="mt-6 max-w-xl text-lg leading-8 text-pretty text-slate-600">
                                    Learnpath menggabungkan roadmap personal, AI
                                    tutor, dan dashboard progres dalam satu
                                    pengalaman belajar yang terasa premium dan
                                    fokus pada hasil nyata.
                                </p>

                                <div className="mt-9 flex flex-wrap items-center gap-3">
                                    <Link
                                        href={
                                            auth.user
                                                ? dashboard()
                                                : canRegister
                                                  ? register()
                                                  : login()
                                        }
                                        className="inline-flex items-center gap-2 rounded-2xl bg-brand-600 px-5 py-3.5 text-sm font-semibold text-white shadow-[0_22px_45px_-24px_rgba(18,35,125,0.8)] transition hover:bg-brand-700"
                                    >
                                        {auth.user
                                            ? 'Lanjutkan belajar'
                                            : 'Mulai gratis 7 hari'}
                                        <ArrowRight className="size-4" />
                                    </Link>

                                    <a
                                        href="#cara-kerja"
                                        className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-700 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                                    >
                                        <CirclePlay className="size-4 text-brand-600" />
                                        Lihat cara kerja
                                    </a>
                                </div>

                                <div className="mt-10 flex flex-wrap items-center gap-5">
                                    <div className="flex -space-x-2">
                                        {[
                                            'bg-gradient-to-br from-amber-300 to-amber-500',
                                            'bg-gradient-to-br from-emerald-300 to-emerald-500',
                                            'bg-gradient-to-br from-violet-300 to-violet-500',
                                            'bg-gradient-to-br from-rose-300 to-rose-500',
                                        ].map((accentClass) => (
                                            <div
                                                key={accentClass}
                                                className={`size-9 rounded-full ring-2 ring-[var(--color-surface)] ${accentClass}`}
                                            />
                                        ))}
                                        <div className="grid size-9 place-items-center rounded-full bg-slate-900 text-[10px] font-bold text-white ring-2 ring-[var(--color-surface)]">
                                            +8k
                                        </div>
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-1 text-amber-500">
                                            {Array.from({ length: 5 }).map(
                                                (_, index) => (
                                                    <Star
                                                        key={index}
                                                        className="size-4 fill-current"
                                                    />
                                                ),
                                            )}
                                            <span className="ml-2 text-sm font-bold text-slate-900">
                                                4.9/5
                                            </span>
                                        </div>
                                        <p className="text-sm text-slate-500">
                                            Dari 8.420 ulasan siswa aktif
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <HeroPanel />
                        </div>
                    </section>

                    <section className="border-y border-brand-100/70 bg-white">
                        <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
                            <p className="text-center text-[11px] font-semibold tracking-[0.2em] text-slate-400 uppercase">
                                Dipakai oleh siswa dari perusahaan dan komunitas
                                belajar terbaik
                            </p>
                            <div className="mt-6 grid grid-cols-2 gap-3 text-center sm:grid-cols-3 lg:grid-cols-6">
                                {partnerLogos.map((logo) => (
                                    <div
                                        key={logo}
                                        className="rounded-2xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-500"
                                    >
                                        {logo}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>

                    <section
                        id="fitur"
                        className="mx-auto max-w-7xl px-5 py-24 lg:px-8"
                    >
                        <div className="max-w-2xl">
                            <p className="text-sm font-semibold tracking-[0.18em] text-brand-600 uppercase">
                                Fitur Utama
                            </p>
                            <h2 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-950">
                                Semua yang dibutuhkan untuk menjaga momentum
                                belajar.
                            </h2>
                            <p className="mt-4 text-lg leading-8 text-slate-600">
                                Template aslinya punya karakter visual yang
                                kuat. Saya pertahankan arah visual itu dan
                                menyesuaikannya ke pengalaman produk yang sudah
                                berjalan di aplikasi ini.
                            </p>
                        </div>

                        <div className="mt-12 grid gap-6 lg:grid-cols-3">
                            {features.map((feature) => (
                                <FeatureCard key={feature.title} {...feature} />
                            ))}
                        </div>
                    </section>

                    <section id="cara-kerja" className="bg-white py-24">
                        <div className="mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-[0.92fr_1.08fr] lg:px-8">
                            <div className="rounded-[2rem] bg-brand-900 p-8 text-white shadow-[0_32px_80px_-40px_rgba(6,11,48,0.75)]">
                                <p className="text-sm font-semibold tracking-[0.18em] text-brand-200 uppercase">
                                    Cara Kerja
                                </p>
                                <h2 className="mt-4 text-3xl font-extrabold tracking-tight">
                                    Jalur yang jelas dari registrasi sampai
                                    hasil nyata.
                                </h2>
                                <div className="mt-8 space-y-4">
                                    {learningSteps.map((step, index) => (
                                        <div
                                            key={step}
                                            className="flex gap-4 rounded-2xl border border-white/10 bg-white/6 p-4"
                                        >
                                            <div className="grid size-10 shrink-0 place-items-center rounded-2xl bg-white/10 text-sm font-bold">
                                                {index + 1}
                                            </div>
                                            <p className="text-sm leading-7 text-brand-100">
                                                {step}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="grid gap-6 sm:grid-cols-2">
                                {metrics.map((metric) => (
                                    <div
                                        key={metric.label}
                                        className="rounded-[1.75rem] border border-brand-100 bg-[linear-gradient(180deg,rgba(255,255,255,1),rgba(247,248,253,1))] p-7 shadow-[0_24px_60px_-36px_rgba(18,35,125,0.35)]"
                                    >
                                        <div className="text-4xl font-extrabold tracking-tight text-brand-700">
                                            {metric.value}
                                        </div>
                                        <p className="mt-3 text-sm leading-7 text-slate-600">
                                            {metric.label}
                                        </p>
                                    </div>
                                ))}

                                <div className="rounded-[1.75rem] border border-slate-200 bg-slate-950 p-7 text-white sm:col-span-2">
                                    <div className="flex items-center gap-3">
                                        <div className="grid size-11 place-items-center rounded-2xl bg-brand-600">
                                            <BriefcaseBusiness className="size-5" />
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-bold">
                                                Sertifikat siap dibagikan
                                            </h3>
                                            <p className="text-sm text-slate-300">
                                                Bukti capaian siswa tampil rapi
                                                untuk HR, mentor, dan tim
                                                internal.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section
                        id="jalur"
                        className="mx-auto max-w-7xl px-5 py-24 lg:px-8"
                    >
                        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                            <div className="max-w-2xl">
                                <p className="text-sm font-semibold tracking-[0.18em] text-brand-600 uppercase">
                                    Jalur Populer
                                </p>
                                <h2 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-950">
                                    Belajar sesuai peran yang ingin kamu capai.
                                </h2>
                            </div>
                            <p className="max-w-xl text-base leading-7 text-slate-600">
                                Setiap jalur punya roadmap, modul, proyek, dan
                                indikator progres yang berbeda.
                            </p>
                        </div>

                        <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
                            {courseTracks.map((track, index) => (
                                <div
                                    key={track}
                                    className="group rounded-[1.75rem] border border-brand-100 bg-white p-6 shadow-[0_20px_50px_-35px_rgba(18,35,125,0.35)] transition hover:-translate-y-1 hover:shadow-[0_28px_70px_-36px_rgba(18,35,125,0.45)]"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-700">
                                            <span className="text-lg font-bold">
                                                0{index + 1}
                                            </span>
                                        </div>
                                        <BadgeCheck className="size-5 text-emerald-500" />
                                    </div>
                                    <h3 className="mt-8 text-xl font-bold text-slate-950">
                                        {track}
                                    </h3>
                                    <p className="mt-3 text-sm leading-7 text-slate-600">
                                        Materi dipilah dari fondasi, praktik,
                                        sampai kesiapan kerja agar siswa tahu
                                        progress mereka dari awal.
                                    </p>
                                    <div className="mt-8 flex items-center gap-2 text-sm font-semibold text-brand-700">
                                        Jelajahi jalur
                                        <ArrowRight className="size-4 transition group-hover:translate-x-1" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="bg-brand-950 py-24 text-white">
                        <div className="mx-auto max-w-7xl px-5 lg:px-8">
                            <div className="grid gap-8 lg:grid-cols-[0.92fr_1.08fr]">
                                <div>
                                    <p className="text-sm font-semibold tracking-[0.18em] text-brand-200 uppercase">
                                        Testimoni
                                    </p>
                                    <h2 className="mt-4 text-4xl font-extrabold tracking-tight">
                                        Pengalaman belajar yang terasa hidup,
                                        bukan sekadar kumpulan video.
                                    </h2>
                                </div>
                                <div className="grid gap-6 lg:grid-cols-3">
                                    {testimonials.map((testimonial) => (
                                        <div
                                            key={testimonial.name}
                                            className="rounded-[1.75rem] border border-white/10 bg-white/6 p-6 backdrop-blur"
                                        >
                                            <div className="flex items-center gap-1 text-amber-400">
                                                {Array.from({ length: 5 }).map(
                                                    (_, index) => (
                                                        <Star
                                                            key={index}
                                                            className="size-4 fill-current"
                                                        />
                                                    ),
                                                )}
                                            </div>
                                            <p className="mt-5 text-sm leading-7 text-brand-100">
                                                “{testimonial.quote}”
                                            </p>
                                            <div className="mt-6">
                                                <div className="font-semibold">
                                                    {testimonial.name}
                                                </div>
                                                <div className="text-sm text-brand-200">
                                                    {testimonial.role}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </section>

                    <section
                        id="harga"
                        className="mx-auto max-w-7xl px-5 py-24 lg:px-8"
                    >
                        <div className="text-center">
                            <p className="text-sm font-semibold tracking-[0.18em] text-brand-600 uppercase">
                                Harga
                            </p>
                            <h2 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-950">
                                Pilih paket yang sesuai dengan ritme belajar
                                kamu.
                            </h2>
                        </div>

                        <div className="mt-12 grid gap-6 lg:grid-cols-3">
                            {pricingPlans.map((plan) => (
                                <div
                                    key={plan.name}
                                    className={`rounded-[1.9rem] border p-7 shadow-[0_24px_60px_-40px_rgba(18,35,125,0.35)] ${
                                        plan.highlighted
                                            ? 'border-brand-600 bg-brand-600 text-white'
                                            : 'border-slate-200 bg-white text-slate-950'
                                    }`}
                                >
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-2xl font-bold">
                                            {plan.name}
                                        </h3>
                                        {plan.highlighted && (
                                            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold tracking-[0.18em] uppercase">
                                                Paling populer
                                            </span>
                                        )}
                                    </div>
                                    <div className="mt-6 flex items-end gap-1">
                                        <span className="text-4xl font-extrabold tracking-tight">
                                            {plan.price}
                                        </span>
                                        <span
                                            className={
                                                plan.highlighted
                                                    ? 'text-brand-100'
                                                    : 'text-slate-500'
                                            }
                                        >
                                            {plan.suffix}
                                        </span>
                                    </div>
                                    <p
                                        className={`mt-4 text-sm leading-7 ${
                                            plan.highlighted
                                                ? 'text-brand-100'
                                                : 'text-slate-600'
                                        }`}
                                    >
                                        {plan.description}
                                    </p>
                                    <ul className="mt-6 space-y-3">
                                        {plan.features.map((feature) => (
                                            <li
                                                key={feature}
                                                className="flex items-start gap-3 text-sm"
                                            >
                                                <Check
                                                    className={`mt-0.5 size-4 shrink-0 ${
                                                        plan.highlighted
                                                            ? 'text-white'
                                                            : 'text-brand-600'
                                                    }`}
                                                />
                                                <span>{feature}</span>
                                            </li>
                                        ))}
                                    </ul>
                                    <Link
                                        href={
                                            auth.user
                                                ? dashboard()
                                                : canRegister
                                                  ? register()
                                                  : login()
                                        }
                                        className={`mt-8 inline-flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                                            plan.highlighted
                                                ? 'bg-white text-brand-700 hover:bg-brand-50'
                                                : 'bg-brand-600 text-white hover:bg-brand-700'
                                        }`}
                                    >
                                        Pilih paket
                                        <ArrowRight className="size-4" />
                                    </Link>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section id="faq" className="bg-white py-24">
                        <div className="mx-auto max-w-5xl px-5 lg:px-8">
                            <div className="text-center">
                                <p className="text-sm font-semibold tracking-[0.18em] text-brand-600 uppercase">
                                    FAQ
                                </p>
                                <h2 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-950">
                                    Pertanyaan yang sering muncul.
                                </h2>
                            </div>
                            <div className="mt-12 space-y-4">
                                {faqs.map((faq) => (
                                    <div
                                        key={faq.question}
                                        className="rounded-[1.5rem] border border-slate-200 bg-slate-50/70 p-6"
                                    >
                                        <h3 className="text-lg font-bold text-slate-950">
                                            {faq.question}
                                        </h3>
                                        <p className="mt-3 text-sm leading-7 text-slate-600">
                                            {faq.answer}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>

                    <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
                        <div className="overflow-hidden rounded-[2rem] bg-[radial-gradient(circle_at_top_left,rgba(86,99,194,0.35),transparent_35%),linear-gradient(135deg,#12237D,#060B30)] px-8 py-10 text-white shadow-[0_32px_80px_-34px_rgba(6,11,48,0.7)] lg:px-12 lg:py-14">
                            <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
                                <div className="max-w-2xl">
                                    <h2 className="text-4xl font-extrabold tracking-tight">
                                        Siap ubah template ini jadi pengalaman
                                        produk yang utuh.
                                    </h2>
                                    <p className="mt-4 text-base leading-8 text-brand-100">
                                        Landing sudah menyatu ke stack Inertia,
                                        route asli, dan palette brand yang kamu
                                        minta. Tinggal lanjut isi data dinamis
                                        saat backend-nya siap.
                                    </p>
                                </div>

                                <Link
                                    href={
                                        auth.user
                                            ? dashboard()
                                            : canRegister
                                              ? register()
                                              : login()
                                    }
                                    className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3.5 text-sm font-semibold text-brand-700 transition hover:bg-brand-50"
                                >
                                    {auth.user
                                        ? 'Masuk ke dashboard'
                                        : 'Coba sekarang'}
                                    <ArrowRight className="size-4" />
                                </Link>
                            </div>
                        </div>
                    </section>
                </main>

                <footer className="border-t border-brand-100/70 bg-white">
                    <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-8 text-sm text-slate-500 lg:flex-row lg:items-center lg:justify-between lg:px-8">
                        <div className="flex items-center gap-3">
                            <div className="grid size-10 place-items-center rounded-2xl bg-brand-600 text-white">
                                <LearnpathMark className="size-5" />
                            </div>
                            <div>
                                <div className="font-semibold text-slate-900">
                                    Learnpath
                                </div>
                                <div>
                                    Belajar terarah untuk talenta digital
                                    Indonesia.
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-6">
                            <a
                                href="#fitur"
                                className="transition hover:text-brand-700"
                            >
                                Fitur
                            </a>
                            <a
                                href="#harga"
                                className="transition hover:text-brand-700"
                            >
                                Harga
                            </a>
                            <a
                                href="#faq"
                                className="transition hover:text-brand-700"
                            >
                                FAQ
                            </a>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}

function FeatureCard({
    icon: Icon,
    title,
    description,
}: {
    icon: typeof Sparkles;
    title: string;
    description: string;
}) {
    return (
        <div className="rounded-[1.75rem] border border-brand-100 bg-white p-7 shadow-[0_24px_60px_-40px_rgba(18,35,125,0.35)]">
            <div className="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-700">
                <Icon className="size-5" />
            </div>
            <h3 className="mt-6 text-2xl font-bold text-slate-950">{title}</h3>
            <p className="mt-4 text-sm leading-7 text-slate-600">
                {description}
            </p>
        </div>
    );
}

function HeroPanel() {
    return (
        <div className="relative mx-auto w-full max-w-[34rem]">
            <div className="relative z-10 rounded-[2rem] border border-white/70 bg-white p-5 shadow-[0_34px_80px_-36px_rgba(18,35,125,0.45)] sm:p-6">
                <div className="flex items-center gap-3">
                    <div className="grid size-11 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white">
                        <BookOpen className="size-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                        <h3 className="truncate text-sm font-bold text-slate-950">
                            Fullstack JavaScript dari Nol
                        </h3>
                        <p className="text-xs text-slate-500">
                            Modul 3 dari 8 · Ayu Pratiwi
                        </p>
                    </div>
                    <span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold tracking-[0.16em] text-emerald-700 uppercase">
                        Live
                    </span>
                </div>

                <div className="relative mt-5 aspect-[16/10] overflow-hidden rounded-[1.6rem] bg-[linear-gradient(135deg,#5663C2,#12237D_55%,#060B30)]">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.3),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(255,255,255,0.12),transparent_30%)]" />
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="grid size-16 place-items-center rounded-full bg-white text-brand-700 shadow-[0_20px_40px_-18px_rgba(0,0,0,0.45)]">
                            <CirclePlay className="size-7 fill-current" />
                        </div>
                    </div>
                    <div className="absolute inset-x-5 bottom-5 flex items-center gap-3 text-xs text-white/90">
                        <span>04:12</span>
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/20">
                            <div className="h-full w-[64%] rounded-full bg-white" />
                        </div>
                        <span>11:30</span>
                    </div>
                </div>

                <div className="mt-5">
                    <div className="flex items-center justify-between text-sm">
                        <span className="font-semibold text-slate-700">
                            Progres modul
                        </span>
                        <span className="font-bold text-brand-700">64%</span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full w-[64%] rounded-full bg-gradient-to-r from-brand-500 to-brand-700" />
                    </div>
                </div>

                <div className="mt-5 space-y-2">
                    {[
                        ['01 · Setup environment', true],
                        ['02 · Variabel & tipe data', true],
                        ['03 · Fungsi & scope', false],
                        ['04 · Async / await', false],
                    ].map(([label, done], index) => (
                        <div
                            key={String(label)}
                            className={`flex items-center gap-3 rounded-2xl px-3 py-3 ring-1 ${
                                index === 2
                                    ? 'bg-brand-50 ring-brand-100'
                                    : 'bg-slate-50 ring-slate-100'
                            }`}
                        >
                            <div
                                className={`grid size-6 place-items-center rounded-xl ${
                                    done
                                        ? 'bg-brand-600 text-white'
                                        : index === 2
                                          ? 'bg-white text-brand-700 ring-1 ring-brand-200'
                                          : 'bg-white text-slate-300 ring-1 ring-slate-200'
                                }`}
                            >
                                {done ? (
                                    <Check className="size-4" />
                                ) : (
                                    <CirclePlay className="size-4" />
                                )}
                            </div>
                            <span className="flex-1 text-sm font-medium text-slate-700">
                                {label}
                            </span>
                            <span className="text-xs text-slate-400">
                                {index === 2 ? '15 mnt' : '8 mnt'}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="absolute top-8 -right-4 hidden w-60 rotate-[4deg] rounded-[1.6rem] border border-slate-200 bg-white p-4 shadow-[0_24px_55px_-34px_rgba(18,35,125,0.4)] sm:block">
                <div className="flex items-center gap-2">
                    <div className="grid size-8 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white">
                        <MessageSquareText className="size-4" />
                    </div>
                    <div className="text-sm font-bold text-slate-900">
                        AI Tutor
                    </div>
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                    Closure terjadi saat fungsi menyimpan referensi ke variabel
                    di lingkup luarnya.
                </p>
            </div>

            <div className="absolute -bottom-6 -left-4 hidden w-64 -rotate-[4deg] items-center gap-3 rounded-[1.6rem] border border-slate-200 bg-white p-4 shadow-[0_24px_55px_-34px_rgba(18,35,125,0.4)] sm:flex">
                <div className="grid size-11 place-items-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white">
                    <BadgeCheck className="size-5" />
                </div>
                <div>
                    <div className="text-sm font-bold text-slate-900">
                        Sertifikat diterbitkan
                    </div>
                    <div className="text-xs text-slate-500">
                        Diverifikasi oleh 14 mitra HR
                    </div>
                </div>
            </div>
        </div>
    );
}

function LearnpathMark({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 64 64"
            className={className}
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path d="M14 10V54H23V10H14Z" fill="currentColor" />
            <path
                d="M30 10H40C47.1797 10 53 15.8203 53 23C53 30.1797 47.1797 36 40 36H30V10ZM39.4 27C41.6091 27 43.4 25.2091 43.4 23C43.4 20.7909 41.6091 19 39.4 19H30V27H39.4Z"
                fill="currentColor"
            />
            <path
                d="M17 48C23.4 36.5 31.2 28.5 43.5 22.5"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
            />
            <path
                d="M39 19L45 20.2L46.2 26.2"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}
