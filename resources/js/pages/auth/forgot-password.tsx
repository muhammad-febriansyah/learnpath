import { Form, Head, Link } from '@inertiajs/react';
import { LoaderCircle, Mail } from 'lucide-react';
import InputError from '@/components/input-error';
import { AuthCard, AuthShell } from '@/components/auth-shell';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { login } from '@/routes';
import { email } from '@/routes/password';

export default function ForgotPassword({ status }: { status?: string }) {
    return (
        <>
            <Head title="Lupa kata sandi" />

            <AuthShell
                eyebrow="Pemulihan akun"
                title="Lupa kata sandi"
                subtitle="Masukkan email untuk menerima link reset password."
            >
                <AuthCard>
                    {status ? (
                        <div className="mb-5 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800 ring-1 ring-emerald-200">
                            {status}
                        </div>
                    ) : null}

                    <Form {...email.form()} className="space-y-4">
                        {({ processing, errors }) => (
                            <>
                                <label className="block">
                                    <Label className="mb-1.5 block text-[13px] font-medium text-slate-700">
                                        Email
                                    </Label>
                                    <div
                                        className={`group flex items-center gap-3 rounded-xl bg-[var(--color-surface)] px-3.5 py-3 ring-1 transition ${
                                            errors.email
                                                ? 'ring-rose-300 focus-within:ring-2 focus-within:ring-rose-400'
                                                : 'ring-slate-200 focus-within:bg-white focus-within:ring-2 focus-within:ring-brand-600'
                                        }`}
                                    >
                                        <Mail className="size-[18px] shrink-0 text-slate-400 group-focus-within:text-brand-600" />
                                        <Input
                                            id="email"
                                            type="email"
                                            name="email"
                                            autoComplete="off"
                                            autoFocus
                                            placeholder="nama@learnpath.id"
                                            className="w-full border-0 bg-transparent p-0 text-[15px] text-slate-900 shadow-none placeholder:text-slate-400 focus-visible:ring-0"
                                        />
                                    </div>
                                    <InputError
                                        message={errors.email}
                                        className="mt-1.5"
                                    />
                                </label>

                                <button
                                    className="relative mt-2 w-full rounded-xl bg-brand-600 py-3.5 text-[15px] font-semibold text-white transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-600/20 focus-visible:outline-none active:bg-brand-800"
                                    disabled={processing}
                                    data-test="email-password-reset-link-button"
                                >
                                    <span
                                        className={
                                            processing ? 'opacity-0' : ''
                                        }
                                    >
                                        Kirim link reset password
                                    </span>
                                    {processing ? (
                                        <span className="absolute inset-0 grid place-items-center">
                                            <LoaderCircle className="size-5 animate-spin" />
                                        </span>
                                    ) : null}
                                </button>

                                <div className="pt-2 text-center text-sm text-slate-500">
                                    Kembali ke{' '}
                                    <Link
                                        href={login()}
                                        className="font-semibold text-brand-600 hover:text-brand-700"
                                    >
                                        halaman masuk
                                    </Link>
                                </div>
                            </>
                        )}
                    </Form>
                </AuthCard>
            </AuthShell>
        </>
    );
}
