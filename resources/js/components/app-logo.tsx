import AppLogoIcon from '@/components/app-logo-icon';

export default function AppLogo() {
    return (
        <>
            <div className="flex aspect-square size-9 items-center justify-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground shadow-[0_18px_30px_-18px_rgba(18,35,125,0.85)]">
                <AppLogoIcon className="size-5 fill-current text-white" />
            </div>
            <div className="ml-1.5 grid flex-1 text-left">
                <span className="mb-0.5 truncate text-sm leading-tight font-semibold text-sidebar-foreground">
                    Learnpath
                </span>
                <span className="truncate text-[10px] font-semibold tracking-[0.18em] text-brand-400 uppercase">
                    Admin Console
                </span>
            </div>
        </>
    );
}
