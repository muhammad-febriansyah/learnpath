import { Link } from '@inertiajs/react';
import { Check, Star } from 'lucide-react';
import type { ReactNode } from 'react';
import { home } from '@/routes';

const socialProofGradients = [
    'from-amber-300 to-amber-500',
    'from-emerald-300 to-emerald-500',
    'from-violet-300 to-violet-500',
    'from-rose-300 to-rose-500',
];

export function AuthShell({
    children,
    title,
    subtitle,
    eyebrow,
    footnote,
}: {
    children: ReactNode;
    title: string;
    subtitle?: ReactNode;
    eyebrow?: string;
    footnote?: ReactNode;
}) {
    return (
        <div className="min-h-screen bg-[var(--color-surface)] text-slate-800">
            <div className="flex min-h-screen">
                <aside className="relative hidden w-[44%] flex-col justify-between overflow-hidden bg-brand-600 p-12 text-white lg:flex xl:w-[42%] xl:p-14">
                    <div className="pointer-events-none absolute inset-0">
                        <div className="absolute -top-32 -left-24 size-[420px] rounded-full bg-white/10 blur-2xl" />
                        <div className="absolute -right-24 -bottom-40 size-[480px] rounded-full bg-brand-400/30 blur-3xl" />
                        <svg
                            className="absolute inset-0 size-full opacity-[0.07]"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <defs>
                                <pattern
                                    id="auth-grid"
                                    width="32"
                                    height="32"
                                    patternUnits="userSpaceOnUse"
                                >
                                    <path
                                        d="M32 0H0V32"
                                        fill="none"
                                        stroke="white"
                                        strokeWidth="1"
                                    />
                                </pattern>
                            </defs>
                            <rect
                                width="100%"
                                height="100%"
                                fill="url(#auth-grid)"
                            />
                        </svg>
                    </div>

                    <div className="relative flex items-center gap-3">
                        <Link href={home()} className="flex items-center gap-3">
                            <div className="grid size-11 place-items-center rounded-xl bg-white/10 ring-1 ring-white/20 backdrop-blur">
                                <LearnpathMark className="size-6 text-white" />
                            </div>
                            <div className="leading-tight">
                                <div className="text-xl font-extrabold tracking-tight">
                                    Learnpath
                                </div>
                                <div className="text-[11px] tracking-[0.18em] text-white/60 uppercase">
                                    Learn Smarter, Grow Faster
                                </div>
                            </div>
                        </Link>
                    </div>

                    <div className="absolute top-12 right-12 hidden items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[12px] font-medium ring-1 ring-white/20 backdrop-blur xl:inline-flex">
                        <span className="relative flex size-2">
                            <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-300 opacity-60" />
                            <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
                        </span>
                        <span className="text-white/85">
                            1.284 siswa belajar sekarang
                        </span>
                    </div>

                    <div className="relative max-w-[26rem] space-y-9">
                        <div className="space-y-5">
                            <h1 className="text-4xl leading-[1.05] font-extrabold tracking-tight text-balance xl:text-[44px]">
                                Jalur belajarmu,{' '}
                                <span className="text-brand-200">terarah</span>{' '}
                                dari hari pertama.
                            </h1>
                            <p className="text-[15px] leading-relaxed text-pretty text-white/75">
                                Kurasi materi, jadwal adaptif, dan progres yang
                                terukur
                                <br />— semua dalam satu tempat.
                            </p>
                        </div>

                        <ul className="max-w-md space-y-2.5">
                            {[
                                'Roadmap personal berbasis tujuan karier',
                                'AI Tutor 24/7 untuk semua kursus',
                                'Sertifikat & portfolio review oleh mentor',
                            ].map((item) => (
                                <li
                                    key={item}
                                    className="flex items-start gap-3 text-[14px] text-white/85"
                                >
                                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-md bg-emerald-400/20 text-emerald-300 ring-1 ring-emerald-300/30">
                                        <Check className="size-3" />
                                    </span>
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="relative max-w-md rounded-2xl bg-white/8 p-5 ring-1 ring-white/15 backdrop-blur">
                        <div className="flex items-center gap-4">
                            <div className="flex shrink-0 -space-x-2">
                                {socialProofGradients.map((gradient, index) => (
                                    <div
                                        key={index}
                                        className={`size-8 rounded-full bg-gradient-to-br ring-2 ring-brand-600 ${gradient}`}
                                    />
                                ))}
                                <div className="grid size-8 place-items-center rounded-full bg-white/15 text-[10px] font-bold ring-2 ring-brand-600">
                                    +8k
                                </div>
                            </div>
                            <div className="min-w-0">
                                <div className="flex items-center gap-1 text-amber-300">
                                    {Array.from({ length: 5 }).map(
                                        (_, index) => (
                                            <Star
                                                key={index}
                                                className="size-3.5 fill-current"
                                            />
                                        ),
                                    )}
                                    <span className="ml-1.5 text-[12px] font-semibold text-white">
                                        4,9 / 5
                                    </span>
                                </div>
                                <div className="mt-0.5 text-[12px] text-white/65">
                                    dari 8.420 ulasan siswa
                                </div>
                            </div>
                        </div>
                    </div>
                </aside>

                <main className="relative flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
                    <div className="absolute top-6 right-6 left-6 flex items-center gap-2.5 lg:hidden">
                        <Link
                            href={home()}
                            className="flex items-center gap-2.5"
                        >
                            <div className="grid size-10 place-items-center rounded-xl bg-brand-600 text-white">
                                <LearnpathMark className="size-5" />
                            </div>
                            <div className="leading-tight">
                                <div className="font-extrabold tracking-tight text-brand-600">
                                    Learnpath
                                </div>
                                <div className="text-[10px] tracking-[0.16em] text-slate-500 uppercase">
                                    Learn Smarter, Grow Faster
                                </div>
                            </div>
                        </Link>
                    </div>

                    <div className="w-full max-w-[440px] pt-16 lg:pt-0">
                        <div className="mb-6">
                            {eyebrow ? (
                                <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-bold tracking-[0.16em] text-brand-700 uppercase ring-1 ring-brand-100">
                                    <span className="size-1.5 rounded-full bg-brand-600" />
                                    {eyebrow}
                                </div>
                            ) : null}

                            <h2
                                className={`text-3xl leading-[1.1] font-extrabold tracking-tight text-balance text-slate-900 sm:text-[34px] ${
                                    eyebrow ? 'mt-3' : ''
                                }`}
                            >
                                {title}
                            </h2>

                            {subtitle ? (
                                <div className="mt-2 text-[14.5px] text-slate-500">
                                    {subtitle}
                                </div>
                            ) : null}
                        </div>

                        {children}

                        {footnote ? (
                            <div className="mt-6 text-center text-[12.5px] text-slate-500">
                                {footnote}
                            </div>
                        ) : null}
                    </div>
                </main>
            </div>
        </div>
    );
}

export function AuthCard({ children }: { children: ReactNode }) {
    return (
        <div className="relative rounded-3xl bg-white p-6 ring-1 ring-slate-200/70 sm:p-8">
            <div
                className="absolute inset-x-8 -top-px h-px bg-gradient-to-r from-transparent via-brand-400/60 to-transparent"
                aria-hidden="true"
            />
            {children}
        </div>
    );
}

export function LearnpathMark({ className }: { className?: string }) {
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

export function GoogleBadge() {
    return (
        <svg viewBox="0 0 48 48" className="size-[20px]" aria-hidden="true">
            <path
                fill="#FFC107"
                d="M43.6 20.5H42V20H24v8h11.3C33.7 32.4 29.3 35.5 24 35.5 17.6 35.5 12.5 30.4 12.5 24S17.6 12.5 24 12.5c2.9 0 5.6 1.1 7.7 2.9l5.7-5.7C33.9 6.5 29.2 4.5 24 4.5 13.2 4.5 4.5 13.2 4.5 24S13.2 43.5 24 43.5c10.7 0 19.5-7.8 19.5-19.5 0-1.2-.1-2.4-.4-3.5Z"
            />
            <path
                fill="#FF3D00"
                d="M6.3 14.7l6.6 4.8C14.5 16 18.9 12.5 24 12.5c2.9 0 5.6 1.1 7.7 2.9l5.7-5.7C33.9 6.5 29.2 4.5 24 4.5 16.3 4.5 9.7 8.9 6.3 14.7Z"
            />
            <path
                fill="#4CAF50"
                d="M24 43.5c5.1 0 9.7-1.9 13.2-5.1l-6.1-5c-2 1.4-4.5 2.2-7.1 2.2-5.3 0-9.7-3.1-11.3-7.5l-6.5 5C9.5 38.9 16.2 43.5 24 43.5Z"
            />
            <path
                fill="#1976D2"
                d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4-4.1 5.4l6.1 5c-.4.4 6.7-4.9 6.7-14.4 0-1.2-.1-2.4-.4-3.5Z"
            />
        </svg>
    );
}
