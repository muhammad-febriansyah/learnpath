import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    BadgeCheck,
    BookOpen,
    Bot,
    CalendarClock,
    ChartColumnBig,
    CircleDollarSign,
    GraduationCap,
    MessagesSquare,
    TrendingUp,
    Users,
} from 'lucide-react';
import { dashboard } from '@/routes';

const kpis = [
    {
        label: 'Total siswa',
        value: '18.426',
        change: '+12,4%',
        helper: 'vs 30 hari sebelumnya',
        icon: Users,
        tint: 'bg-brand-50 text-brand-700',
        progress: 'w-[82%]',
    },
    {
        label: 'Kursus aktif',
        value: '128',
        change: '+6 baru',
        helper: 'minggu ini',
        icon: BookOpen,
        tint: 'bg-emerald-50 text-emerald-700',
        progress: 'w-[68%]',
    },
    {
        label: 'Pendapatan',
        value: 'Rp 482 Jt',
        change: '+8,1%',
        helper: 'MRR Mei 2026',
        icon: CircleDollarSign,
        tint: 'bg-violet-50 text-violet-700',
        progress: 'w-[74%]',
    },
    {
        label: 'Completion rate',
        value: '76,3%',
        change: 'Target 80%',
        helper: 'stabil selama 2 minggu',
        icon: BadgeCheck,
        tint: 'bg-amber-50 text-amber-700',
        progress: 'w-[76%]',
    },
];

const activities = [
    { day: 'Sen', current: 62, previous: 38 },
    { day: 'Sel', current: 71, previous: 45 },
    { day: 'Rab', current: 68, previous: 41 },
    { day: 'Kam', current: 80, previous: 57 },
    { day: 'Jum', current: 87, previous: 61 },
    { day: 'Sab', current: 74, previous: 52 },
    { day: 'Min', current: 92, previous: 64 },
];

const topCourses = [
    {
        title: 'Fullstack JavaScript dari Nol',
        category: 'Web Dev',
        instructor: 'Ayu Pratiwi',
        students: '1.843',
        completion: 82,
        revenue: 'Rp 92 Jt',
    },
    {
        title: 'Machine Learning untuk Pemula',
        category: 'Data & AI',
        instructor: 'Reza Mahendra',
        students: '1.521',
        completion: 71,
        revenue: 'Rp 76 Jt',
    },
    {
        title: 'UI/UX Foundations',
        category: 'Design',
        instructor: 'Nadia Sari',
        students: '1.287',
        completion: 88,
        revenue: 'Rp 64 Jt',
    },
];

const upcomingCohorts = [
    {
        title: 'Bootcamp Frontend #14',
        date: '20 Mei 2026',
        time: '19:00 WIB',
        seats: '32 / 40',
        progress: 80,
        tone: 'bg-brand-600',
    },
    {
        title: 'Workshop Prompt Engineering',
        date: '22 Mei 2026',
        time: '20:00 WIB',
        seats: '78 / 120',
        progress: 65,
        tone: 'bg-violet-600',
    },
    {
        title: 'Live Q&A Data Career Path',
        date: '25 Mei 2026',
        time: '19:30 WIB',
        seats: '210 / 300',
        progress: 70,
        tone: 'bg-emerald-600',
    },
];

const recentStudents = [
    {
        name: 'Rifqi Andika',
        plan: 'Pro',
        status: 'Online',
        accent: 'from-brand-300 to-brand-500',
    },
    {
        name: 'Maya Anggraini',
        plan: 'Basic',
        status: 'Online',
        accent: 'from-emerald-300 to-emerald-500',
    },
    {
        name: 'Kirana Putri',
        plan: 'Team',
        status: 'Review',
        accent: 'from-violet-300 to-violet-500',
    },
    {
        name: 'Yoga Adi',
        plan: 'Basic',
        status: 'Offline',
        accent: 'from-amber-300 to-orange-500',
    },
];

const tasks = [
    'Tinjau 4 pengajuan kursus baru',
    'Setujui penarikan dana instruktur',
    'Balas 7 tiket dukungan prioritas',
    'Jadwalkan pengumuman cohort Juni',
];

export default function Dashboard() {
    return (
        <>
            <Head title="Dashboard" />

            <div className="flex flex-1 flex-col gap-6 rounded-[1.75rem] bg-transparent p-4 lg:p-6">
                <section className="overflow-hidden rounded-[2rem] bg-[radial-gradient(circle_at_top_left,rgba(86,99,194,0.35),transparent_35%),linear-gradient(135deg,#12237D,#060B30)] px-6 py-7 text-white shadow-[0_30px_80px_-40px_rgba(6,11,48,0.75)] lg:px-8 lg:py-8">
                    <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
                        <div className="max-w-3xl">
                            <p className="text-sm font-semibold tracking-[0.18em] text-brand-100 uppercase">
                                Learnpath Console
                            </p>
                            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-balance lg:text-4xl">
                                Dashboard yang terasa seperti produk jadi, bukan
                                starter placeholder.
                            </h1>
                            <p className="mt-4 max-w-2xl text-sm leading-7 text-brand-100/95 lg:text-base">
                                Saya bawa arah visual dari template ke area
                                utama aplikasi ini, sambil tetap mempertahankan
                                layout sidebar dan alur Inertia yang sudah
                                dipakai sistem.
                            </p>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                            <QuickStat
                                icon={GraduationCap}
                                label="Jalur aktif"
                                value="12"
                            />
                            <QuickStat
                                icon={Bot}
                                label="Sesi AI tutor"
                                value="4.928"
                            />
                            <QuickStat
                                icon={MessagesSquare}
                                label="Pesan masuk"
                                value="38"
                            />
                        </div>
                    </div>
                </section>

                <section className="grid gap-4 xl:grid-cols-4">
                    {kpis.map((item) => (
                        <article
                            key={item.label}
                            className="rounded-[1.6rem] border border-brand-100 bg-white p-5 shadow-[0_20px_55px_-38px_rgba(18,35,125,0.35)]"
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <p className="text-sm font-medium text-slate-500">
                                        {item.label}
                                    </p>
                                    <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950">
                                        {item.value}
                                    </h2>
                                </div>
                                <div
                                    className={`grid size-11 place-items-center rounded-2xl ${item.tint}`}
                                >
                                    <item.icon className="size-5" />
                                </div>
                            </div>
                            <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-brand-700">
                                <TrendingUp className="size-4" />
                                {item.change}
                            </div>
                            <p className="mt-1 text-sm text-slate-500">
                                {item.helper}
                            </p>
                            <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100">
                                <div
                                    className={`h-full rounded-full bg-brand-600 ${item.progress}`}
                                />
                            </div>
                        </article>
                    ))}
                </section>

                <section className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
                    <article className="rounded-[1.8rem] border border-brand-100 bg-white p-6 shadow-[0_24px_60px_-40px_rgba(18,35,125,0.35)]">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <p className="text-sm font-semibold tracking-[0.18em] text-brand-600 uppercase">
                                    Aktivitas
                                </p>
                                <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950">
                                    Intensitas belajar minggu ini
                                </h2>
                            </div>
                            <div className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1.5 text-sm font-semibold text-brand-700">
                                <ChartColumnBig className="size-4" />7 hari
                                terakhir
                            </div>
                        </div>

                        <div className="mt-8 space-y-5">
                            {activities.map((activity) => (
                                <div
                                    key={activity.day}
                                    className="grid grid-cols-[3rem_1fr] items-center gap-4"
                                >
                                    <span className="text-sm font-semibold text-slate-500">
                                        {activity.day}
                                    </span>
                                    <div className="space-y-2">
                                        <div>
                                            <div className="mb-1 flex items-center justify-between text-xs text-slate-500">
                                                <span>Sesi aktif</span>
                                                <span>{activity.current}%</span>
                                            </div>
                                            <div className="h-2.5 overflow-hidden rounded-full bg-brand-50">
                                                <div
                                                    className="h-full rounded-full bg-brand-600"
                                                    style={{
                                                        width: `${activity.current}%`,
                                                    }}
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <div className="mb-1 flex items-center justify-between text-xs text-slate-400">
                                                <span>Baseline</span>
                                                <span>
                                                    {activity.previous}%
                                                </span>
                                            </div>
                                            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                                                <div
                                                    className="h-full rounded-full bg-slate-300"
                                                    style={{
                                                        width: `${activity.previous}%`,
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </article>

                    <article className="rounded-[1.8rem] border border-slate-200 bg-slate-950 p-6 text-white shadow-[0_28px_75px_-42px_rgba(6,11,48,0.65)]">
                        <p className="text-sm font-semibold tracking-[0.18em] text-brand-200 uppercase">
                            Fokus Hari Ini
                        </p>
                        <h2 className="mt-2 text-2xl font-extrabold tracking-tight">
                            Prioritas operasional yang perlu ditindak.
                        </h2>
                        <div className="mt-6 space-y-3">
                            {tasks.map((task, index) => (
                                <div
                                    key={task}
                                    className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/6 px-4 py-3"
                                >
                                    <div className="grid size-8 place-items-center rounded-xl bg-white/10 text-sm font-bold">
                                        {index + 1}
                                    </div>
                                    <p className="text-sm leading-6 text-brand-100">
                                        {task}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </article>
                </section>

                <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
                    <article className="rounded-[1.8rem] border border-brand-100 bg-white p-6 shadow-[0_24px_60px_-40px_rgba(18,35,125,0.35)]">
                        <div className="flex items-center justify-between gap-4">
                            <div>
                                <p className="text-sm font-semibold tracking-[0.18em] text-brand-600 uppercase">
                                    Kursus Teratas
                                </p>
                                <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950">
                                    Revenue driver bulan ini
                                </h2>
                            </div>
                            <div className="hidden rounded-full bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-600 sm:inline-flex">
                                Update real-time
                            </div>
                        </div>

                        <div className="mt-6 space-y-4">
                            {topCourses.map((course) => (
                                <div
                                    key={course.title}
                                    className="rounded-[1.5rem] border border-slate-200 bg-slate-50/70 p-5"
                                >
                                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                                        <div>
                                            <div className="inline-flex rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">
                                                {course.category}
                                            </div>
                                            <h3 className="mt-3 text-lg font-bold text-slate-950">
                                                {course.title}
                                            </h3>
                                            <p className="mt-1 text-sm text-slate-500">
                                                Instruktur: {course.instructor}
                                            </p>
                                        </div>
                                        <div className="grid gap-4 text-sm sm:grid-cols-3">
                                            <MetricPill
                                                label="Siswa"
                                                value={course.students}
                                            />
                                            <MetricPill
                                                label="Completion"
                                                value={`${course.completion}%`}
                                            />
                                            <MetricPill
                                                label="Revenue"
                                                value={course.revenue}
                                            />
                                        </div>
                                    </div>
                                    <div className="mt-4 h-2 overflow-hidden rounded-full bg-white">
                                        <div
                                            className="h-full rounded-full bg-brand-600"
                                            style={{
                                                width: `${course.completion}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </article>

                    <div className="grid gap-6">
                        <article className="rounded-[1.8rem] border border-brand-100 bg-white p-6 shadow-[0_24px_60px_-40px_rgba(18,35,125,0.35)]">
                            <p className="text-sm font-semibold tracking-[0.18em] text-brand-600 uppercase">
                                Cohort Mendatang
                            </p>
                            <div className="mt-6 space-y-4">
                                {upcomingCohorts.map((cohort) => (
                                    <div
                                        key={cohort.title}
                                        className="rounded-[1.4rem] border border-slate-200 p-4"
                                    >
                                        <div className="flex items-start justify-between gap-4">
                                            <div>
                                                <h3 className="font-bold text-slate-950">
                                                    {cohort.title}
                                                </h3>
                                                <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                                                    <CalendarClock className="size-4" />
                                                    {cohort.date} ·{' '}
                                                    {cohort.time}
                                                </div>
                                            </div>
                                            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                                                {cohort.seats}
                                            </span>
                                        </div>
                                        <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                                            <div
                                                className={`h-full rounded-full ${cohort.tone}`}
                                                style={{
                                                    width: `${cohort.progress}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </article>

                        <article className="rounded-[1.8rem] border border-slate-200 bg-white p-6 shadow-[0_24px_60px_-40px_rgba(18,35,125,0.35)]">
                            <div className="flex items-center justify-between gap-4">
                                <div>
                                    <p className="text-sm font-semibold tracking-[0.18em] text-brand-600 uppercase">
                                        Siswa Baru
                                    </p>
                                    <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950">
                                        Aktivitas terbaru
                                    </h2>
                                </div>
                                <Link
                                    href={dashboard()}
                                    className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700"
                                >
                                    Lihat semua
                                    <ArrowRight className="size-4" />
                                </Link>
                            </div>

                            <div className="mt-6 space-y-4">
                                {recentStudents.map((student) => (
                                    <div
                                        key={student.name}
                                        className="flex items-center gap-4"
                                    >
                                        <div
                                            className={`size-12 rounded-2xl bg-gradient-to-br ${student.accent}`}
                                        />
                                        <div className="min-w-0 flex-1">
                                            <div className="font-semibold text-slate-950">
                                                {student.name}
                                            </div>
                                            <div className="text-sm text-slate-500">
                                                Plan {student.plan}
                                            </div>
                                        </div>
                                        <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">
                                            {student.status}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </article>
                    </div>
                </section>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};

function QuickStat({
    icon: Icon,
    label,
    value,
}: {
    icon: typeof Users;
    label: string;
    value: string;
}) {
    return (
        <div className="rounded-[1.4rem] border border-white/10 bg-white/8 px-4 py-4 backdrop-blur">
            <div className="flex items-center gap-3">
                <div className="grid size-10 place-items-center rounded-2xl bg-white/10 text-brand-100">
                    <Icon className="size-5" />
                </div>
                <div>
                    <div className="text-xs font-medium text-brand-100">
                        {label}
                    </div>
                    <div className="text-xl font-bold">{value}</div>
                </div>
            </div>
        </div>
    );
}

function MetricPill({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-2xl border border-white bg-white px-3 py-2 text-center shadow-[0_10px_20px_-18px_rgba(15,23,42,0.35)]">
            <div className="text-[11px] font-medium text-slate-500">
                {label}
            </div>
            <div className="mt-1 text-sm font-bold text-slate-950">{value}</div>
        </div>
    );
}
