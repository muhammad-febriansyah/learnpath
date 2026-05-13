import { Form, Head, Link } from '@inertiajs/react';
import { AuthCard, AuthShell } from '@/components/auth-shell';
import { Spinner } from '@/components/ui/spinner';
import { logout } from '@/routes';
import { send } from '@/routes/verification';

export default function VerifyEmail({ status }: { status?: string }) {
    return (
        <>
            <Head title="Verifikasi email" />

            <AuthShell
                eyebrow="Verifikasi akun"
                title="Verifikasi email"
                subtitle="Silakan cek email Anda dan klik tautan verifikasi yang baru saja kami kirim."
            >
                <AuthCard>
                    {status === 'verification-link-sent' ? (
                        <div className="mb-5 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800 ring-1 ring-emerald-200">
                            Link verifikasi baru sudah kami kirim ke email Anda.
                        </div>
                    ) : null}

                    <Form {...send.form()} className="space-y-4 text-center">
                        {({ processing }) => (
                            <>
                                <button
                                    disabled={processing}
                                    className="relative w-full rounded-xl bg-brand-600 py-3.5 text-[15px] font-semibold text-white transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-600/20 focus-visible:outline-none active:bg-brand-800"
                                >
                                    <span
                                        className={
                                            processing ? 'opacity-0' : ''
                                        }
                                    >
                                        Kirim ulang email verifikasi
                                    </span>
                                    {processing ? (
                                        <span className="absolute inset-0 grid place-items-center">
                                            <Spinner className="size-5 animate-spin" />
                                        </span>
                                    ) : null}
                                </button>

                                <Link
                                    href={logout()}
                                    className="mx-auto block text-sm font-semibold text-brand-600 hover:text-brand-700"
                                >
                                    Keluar
                                </Link>
                            </>
                        )}
                    </Form>
                </AuthCard>
            </AuthShell>
        </>
    );
}
