import { Form, Head, Link } from '@inertiajs/react';
import { ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { AuthCard, AuthShell, GoogleBadge } from '@/components/auth-shell';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { register } from '@/routes';
import { store } from '@/routes/login';
import { request } from '@/routes/password';

type Props = {
    status?: string;
    canResetPassword: boolean;
    canRegister: boolean;
};

export default function Login({
    status,
    canResetPassword,
    canRegister,
}: Props) {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <>
            <Head title="Masuk" />

            <AuthShell
                eyebrow="Selamat datang kembali"
                title="Masuk ke akun Anda"
                subtitle={
                    <>
                        Belum punya akun?{' '}
                        {canRegister ? (
                            <Link
                                href={register()}
                                className="font-semibold text-brand-600 underline-offset-4 hover:text-brand-700 hover:underline"
                            >
                                Daftar gratis
                            </Link>
                        ) : null}
                    </>
                }
                footnote={
                    <>
                        Dengan masuk, Anda menyetujui{' '}
                        <a
                            href="#"
                            className="text-slate-700 underline underline-offset-2 hover:text-brand-600"
                        >
                            Ketentuan
                        </a>{' '}
                        &{' '}
                        <a
                            href="#"
                            className="text-slate-700 underline underline-offset-2 hover:text-brand-600"
                        >
                            Kebijakan Privasi
                        </a>
                        .
                    </>
                }
            >
                <AuthCard>
                    {status ? (
                        <div className="mb-5 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800 ring-1 ring-emerald-200">
                            {status}
                        </div>
                    ) : null}

                    <Form
                        {...store.form()}
                        resetOnSuccess={['password']}
                        className="space-y-4"
                    >
                        {({ processing, errors }) => (
                            <>
                                <FieldShell
                                    label="Email"
                                    icon={<Mail className="size-[18px]" />}
                                    error={errors.email}
                                >
                                    <Input
                                        type="email"
                                        name="email"
                                        autoComplete="email"
                                        autoFocus
                                        required
                                        tabIndex={1}
                                        placeholder="nama@learnpath.id"
                                        className="w-full border-0 bg-transparent p-0 text-[15px] text-slate-900 shadow-none placeholder:text-slate-400 focus-visible:ring-0"
                                    />
                                </FieldShell>

                                <FieldShell
                                    label="Kata sandi"
                                    icon={<Lock className="size-[18px]" />}
                                    error={errors.password}
                                    trailing={
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowPassword(
                                                    (current) => !current,
                                                )
                                            }
                                            aria-label={
                                                showPassword
                                                    ? 'Sembunyikan'
                                                    : 'Tampilkan'
                                            }
                                            className="text-slate-400 transition hover:text-brand-600"
                                        >
                                            {showPassword ? (
                                                <EyeOff className="size-[18px]" />
                                            ) : (
                                                <Eye className="size-[18px]" />
                                            )}
                                        </button>
                                    }
                                >
                                    <Input
                                        type={
                                            showPassword ? 'text' : 'password'
                                        }
                                        name="password"
                                        autoComplete="current-password"
                                        required
                                        tabIndex={2}
                                        placeholder="••••••••"
                                        className="w-full border-0 bg-transparent p-0 text-[15px] tracking-wider text-slate-900 shadow-none placeholder:text-slate-400 focus-visible:ring-0"
                                    />
                                </FieldShell>

                                <div className="flex items-center justify-between pt-1">
                                    <label className="inline-flex cursor-pointer items-center gap-2.5 select-none">
                                        <Checkbox
                                            id="remember"
                                            name="remember"
                                            tabIndex={3}
                                            className="size-[18px] rounded-md border-slate-300 data-[state=checked]:border-brand-600 data-[state=checked]:bg-brand-600 data-[state=checked]:text-white"
                                        />
                                        <span className="text-[14px] text-slate-600">
                                            Ingat saya
                                        </span>
                                    </label>
                                    {canResetPassword ? (
                                        <Link
                                            href={request()}
                                            className="text-[14px] font-semibold text-brand-600 hover:text-brand-700"
                                            tabIndex={5}
                                        >
                                            Lupa kata sandi?
                                        </Link>
                                    ) : null}
                                </div>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    tabIndex={4}
                                    data-test="login-button"
                                    className="relative mt-2 w-full rounded-xl bg-brand-600 py-3.5 text-[15px] font-semibold text-white transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-600/20 focus-visible:outline-none active:bg-brand-800"
                                >
                                    <span
                                        className={`inline-flex items-center justify-center gap-2 ${
                                            processing ? 'opacity-0' : ''
                                        }`}
                                    >
                                        Masuk
                                        <ArrowRight className="size-4" />
                                    </span>
                                    {processing ? (
                                        <span className="absolute inset-0 grid place-items-center">
                                            <Spinner className="size-5 animate-spin" />
                                        </span>
                                    ) : null}
                                </button>

                                <div className="my-6 flex items-center gap-3 text-[11px] tracking-[0.16em] text-slate-400 uppercase">
                                    <span className="h-px flex-1 bg-slate-200" />
                                    atau lanjut dengan
                                    <span className="h-px flex-1 bg-slate-200" />
                                </div>

                                <button
                                    type="button"
                                    className="group inline-flex w-full items-center justify-center gap-3 rounded-xl bg-white py-3 text-[14.5px] font-semibold text-slate-700 ring-1 ring-slate-200 transition hover:bg-slate-50 hover:ring-slate-300"
                                >
                                    <GoogleBadge />
                                    <span>Lanjutkan dengan Google</span>
                                </button>

                                <p className="mt-4 text-center text-[12px] text-slate-500">
                                    Akun korporat?{' '}
                                    <a
                                        href="#"
                                        className="font-semibold text-brand-600 hover:text-brand-700"
                                    >
                                        Masuk dengan SSO
                                    </a>
                                </p>
                            </>
                        )}
                    </Form>
                </AuthCard>
            </AuthShell>
        </>
    );
}

function FieldShell({
    label,
    icon,
    error,
    trailing,
    children,
}: {
    label: string;
    icon: React.ReactNode;
    error?: string;
    trailing?: React.ReactNode;
    children: React.ReactNode;
}) {
    return (
        <label className="block">
            <Label className="mb-1.5 block text-[13px] font-medium text-slate-700">
                {label}
            </Label>
            <div
                className={`group flex items-center gap-3 rounded-xl bg-[var(--color-surface)] px-3.5 py-3 ring-1 transition ${
                    error
                        ? 'ring-rose-300 focus-within:ring-2 focus-within:ring-rose-400'
                        : 'ring-slate-200 focus-within:bg-white focus-within:ring-2 focus-within:ring-brand-600'
                }`}
            >
                <span
                    className={`shrink-0 ${
                        error
                            ? 'text-rose-400'
                            : 'text-slate-400 group-focus-within:text-brand-600'
                    }`}
                >
                    {icon}
                </span>
                <div className="min-w-0 flex-1">{children}</div>
                {trailing ? <span className="shrink-0">{trailing}</span> : null}
            </div>
            <InputError message={error} className="mt-1.5" />
        </label>
    );
}
