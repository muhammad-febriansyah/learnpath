import { Link, usePage } from '@inertiajs/react';
import {
    Bell,
    ChevronRight,
    HelpCircle,
    Search,
    SunMedium,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { useInitials } from '@/hooks/use-initials';
import { edit as profileEdit } from '@/routes/profile';
import type { BreadcrumbItem as BreadcrumbItemType } from '@/types';

export function AppSidebarHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItemType[];
}) {
    const { auth } = usePage().props;
    const getInitials = useInitials();

    return (
        <header className="sticky top-0 z-20 bg-[var(--color-surface)]/85 backdrop-blur supports-[backdrop-filter]:bg-[var(--color-surface)]/70">
            <div className="flex h-[68px] items-center gap-3 border-b border-slate-200/70 px-5 lg:px-8">
                <SidebarTrigger className="size-10 rounded-xl bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 hover:text-brand-600" />

                <div className="hidden items-center gap-1.5 text-[12.5px] text-slate-500 md:flex">
                    {breadcrumbs.length > 1 ? (
                        <Breadcrumbs breadcrumbs={breadcrumbs} />
                    ) : (
                        <>
                            <span>Beranda</span>
                            <ChevronRight className="size-3 text-slate-300" />
                            <span className="font-semibold text-slate-900">
                                Dasbor
                            </span>
                        </>
                    )}
                </div>

                <div className="flex-1" />

                <div className="hidden w-[320px] items-center gap-2 rounded-xl bg-white px-3.5 py-2.5 ring-1 ring-slate-200 transition focus-within:ring-2 focus-within:ring-brand-600 md:flex">
                    <Search className="size-[18px] text-slate-400" />
                    <input
                        placeholder="Cari kursus, siswa..."
                        className="min-w-0 flex-1 bg-transparent text-[13.5px] outline-none placeholder:text-slate-400"
                    />
                    <span className="rounded px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 ring-1 ring-slate-200">
                        ⌘K
                    </span>
                </div>

                <div className="flex items-center gap-2">
                    <HeaderIconButton title="Mode terang">
                        <SunMedium className="size-[18px]" />
                    </HeaderIconButton>

                    <HeaderIconButton
                        title="Bantuan"
                        className="hidden sm:grid"
                    >
                        <HelpCircle className="size-[18px]" />
                    </HeaderIconButton>

                    <button className="relative grid size-10 place-items-center rounded-xl bg-white text-slate-600 ring-1 ring-slate-200 transition hover:bg-slate-50">
                        <Bell className="size-[18px]" />
                        <span className="absolute top-2 right-2.5 size-2 rounded-full bg-rose-500 ring-2 ring-white" />
                    </button>

                    {auth.user ? (
                        <Link
                            href={profileEdit()}
                            className="ml-1 hidden items-center gap-2 border-l border-slate-200 pl-2 sm:flex"
                        >
                            <div className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-brand-300 to-brand-600 text-[12px] font-bold text-white">
                                {getInitials(auth.user.name)}
                            </div>
                            <div className="hidden leading-tight lg:block">
                                <div className="text-[13px] font-semibold text-slate-900">
                                    {auth.user.name}
                                </div>
                                <div className="text-[11px] text-slate-500">
                                    Super Admin
                                </div>
                            </div>
                        </Link>
                    ) : null}
                </div>
            </div>
        </header>
    );
}

function HeaderIconButton({
    children,
    title,
    className = '',
}: {
    children: ReactNode;
    title: string;
    className?: string;
}) {
    return (
        <button
            title={title}
            className={`grid size-10 place-items-center rounded-xl bg-white text-slate-600 ring-1 ring-slate-200 transition hover:bg-slate-50 ${className}`}
        >
            {children}
        </button>
    );
}
