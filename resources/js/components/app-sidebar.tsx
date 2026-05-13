import { Link, usePage } from '@inertiajs/react';
import type { InertiaLinkProps } from '@inertiajs/react';
import {
    BadgeCheck,
    BookOpen,
    ChevronRight,
    CreditCard,
    FileBarChart2,
    GraduationCap,
    LayoutDashboard,
    LogOut,
    MessageSquareMore,
    Settings2,
    Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import AppLogo from '@/components/app-logo';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { useInitials } from '@/hooks/use-initials';
import { cn } from '@/lib/utils';
import { logout } from '@/routes';
import { dashboard } from '@/routes';
import { edit as profileEdit } from '@/routes/profile';
import { edit as securityEdit } from '@/routes/security';

type SidebarNavItem = {
    title: string;
    href?: NonNullable<InertiaLinkProps['href']>;
    icon: LucideIcon;
    badge?: string;
};

const navGroups: Array<{ label: string; items: SidebarNavItem[] }> = [
    {
        label: 'Umum',
        items: [
            {
                title: 'Dasbor',
                href: dashboard(),
                icon: LayoutDashboard,
            },
            {
                title: 'Kursus',
                icon: BookOpen,
                badge: '128',
            },
            {
                title: 'Siswa',
                icon: Users,
            },
            {
                title: 'Instruktur',
                icon: GraduationCap,
            },
        ],
    },
    {
        label: 'Operasional',
        items: [
            {
                title: 'Pembayaran',
                icon: CreditCard,
            },
            {
                title: 'Sertifikat',
                icon: BadgeCheck,
            },
            {
                title: 'Laporan',
                icon: FileBarChart2,
            },
            {
                title: 'Pesan',
                icon: MessageSquareMore,
                badge: '3',
            },
        ],
    },
    {
        label: 'Pengaturan',
        items: [
            {
                title: 'Profil',
                href: profileEdit(),
                icon: Settings2,
            },
            {
                title: 'Keamanan',
                href: securityEdit(),
                icon: Settings2,
            },
        ],
    },
];

export function AppSidebar() {
    const { auth } = usePage().props;
    const { isCurrentUrl } = useCurrentUrl();
    const getInitials = useInitials();

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader className="border-b border-slate-100 px-3 py-3">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            size="lg"
                            asChild
                            className="h-auto rounded-xl px-2 py-2 hover:bg-transparent"
                        >
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent className="px-3 py-4">
                <div className="space-y-5">
                    {navGroups.map((group) => (
                        <section key={group.label} className="space-y-2">
                            <div className="px-3 text-[10px] font-semibold tracking-[0.18em] text-slate-400 uppercase group-data-[collapsible=icon]:hidden">
                                {group.label}
                            </div>
                            <SidebarMenu className="space-y-1">
                                {group.items.map((item) => {
                                    const isActive = item.href
                                        ? isCurrentUrl(item.href)
                                        : false;
                                    const Icon = item.icon;

                                    return (
                                        <SidebarMenuItem key={item.title}>
                                            {item.href ? (
                                                <SidebarMenuButton
                                                    asChild
                                                    isActive={isActive}
                                                    tooltip={{
                                                        children: item.title,
                                                    }}
                                                    className={cn(
                                                        'h-auto rounded-xl px-3 py-2.5 text-[14px] font-medium transition',
                                                        isActive
                                                            ? 'bg-brand-600 text-white shadow-[0_8px_18px_-10px_rgba(18,35,125,0.6)] hover:bg-brand-700 hover:text-white'
                                                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                                                    )}
                                                >
                                                    <Link
                                                        href={item.href}
                                                        prefetch
                                                    >
                                                        <Icon
                                                            className={cn(
                                                                'size-[18px]',
                                                                isActive
                                                                    ? 'text-white'
                                                                    : 'text-slate-400',
                                                            )}
                                                        />
                                                        <span>
                                                            {item.title}
                                                        </span>
                                                        {item.badge ? (
                                                            <span
                                                                className={cn(
                                                                    'ml-auto rounded-md px-1.5 py-0.5 text-[10px] font-bold group-data-[collapsible=icon]:hidden',
                                                                    isActive
                                                                        ? 'bg-white/20 text-white'
                                                                        : 'bg-brand-50 text-brand-600',
                                                                )}
                                                            >
                                                                {item.badge}
                                                            </span>
                                                        ) : null}
                                                    </Link>
                                                </SidebarMenuButton>
                                            ) : (
                                                <SidebarMenuButton
                                                    tooltip={{
                                                        children: item.title,
                                                    }}
                                                    className="h-auto cursor-default rounded-xl px-3 py-2.5 text-[14px] font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                                                >
                                                    <Icon className="size-[18px] text-slate-400" />
                                                    <span>{item.title}</span>
                                                    {item.badge ? (
                                                        <span className="ml-auto rounded-md bg-brand-50 px-1.5 py-0.5 text-[10px] font-bold text-brand-600 group-data-[collapsible=icon]:hidden">
                                                            {item.badge}
                                                        </span>
                                                    ) : null}
                                                </SidebarMenuButton>
                                            )}
                                        </SidebarMenuItem>
                                    );
                                })}
                            </SidebarMenu>
                        </section>
                    ))}
                </div>
            </SidebarContent>

            <SidebarFooter className="border-t border-slate-100 p-3">
                <div className="group-data-[collapsible=icon]:hidden">
                    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 to-brand-800 p-4 text-white">
                        <div className="absolute -top-10 -right-10 size-28 rounded-full bg-white/10 blur-xl" />
                        <div className="relative">
                            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase">
                                <span className="size-1.5 rounded-full bg-emerald-300" />
                                Baru
                            </div>
                            <div className="mt-2 pr-6 text-[15px] leading-snug font-bold">
                                Aktifkan AI Tutor untuk semua kursus
                            </div>
                            <button className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-[12px] font-semibold text-brand-700 transition hover:bg-brand-50">
                                Pelajari
                                <ChevronRight className="size-3.5" />
                            </button>
                        </div>
                    </div>
                </div>

                {auth.user ? (
                    <div className="flex items-center gap-3 pt-3">
                        <div className="relative shrink-0">
                            <div className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-brand-300 to-brand-600 text-sm font-bold text-white">
                                {getInitials(auth.user.name)}
                            </div>
                            <span className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                        </div>
                        <div className="min-w-0 flex-1 leading-tight group-data-[collapsible=icon]:hidden">
                            <div className="truncate text-[13px] font-semibold text-slate-900">
                                {auth.user.name}
                            </div>
                            <div className="truncate text-[11px] text-slate-500">
                                {auth.user.email}
                            </div>
                        </div>
                        <Link
                            href={logout()}
                            as="button"
                            title="Keluar"
                            className="grid size-8 place-items-center rounded-lg text-slate-400 transition group-data-[collapsible=icon]:hidden hover:bg-slate-100 hover:text-rose-500"
                            data-test="logout-button"
                        >
                            <LogOut className="size-4" />
                        </Link>
                    </div>
                ) : null}
            </SidebarFooter>
        </Sidebar>
    );
}
