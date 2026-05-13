import { Form, Head, Link } from '@inertiajs/react';
import { Eye, EyeOff, Lock, Mail, UserRound } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { AuthCard, AuthShell } from '@/components/auth-shell';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { login } from '@/routes';
import { store } from '@/routes/register';

type Props = {
    passwordRules: string;
};

export default function Register({ passwordRules }: Props) {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmation, setShowConfirmation] = useState(false);

    return (
        <>
            <Head title="Daftar" />

            <AuthShell
                eyebrow="Mulai perjalanan baru"
                title="Buat akun Anda"
                subtitle={
                    <>
                        Sudah punya akun?{' '}
                        <Link
                            href={login()}
                            className="font-semibold text-brand-600 underline-offset-4 hover:text-brand-700 hover:underline"
                        >
                            Masuk
                        </Link>
                    </>
                }
            >
                <AuthCard>
                    <Form
                        {...store.form()}
                        resetOnSuccess={['password', 'password_confirmation']}
                        disableWhileProcessing
                        className="space-y-4"
                    >
                        {({ processing, errors }) => (
                            <>
                                <FieldShell
                                    label="Nama lengkap"
                                    icon={<UserRound className="size-[18px]" />}
                                    error={errors.name}
                                >
                                    <Input
                                        name="name"
                                        autoComplete="name"
                                        autoFocus
                                        required
                                        tabIndex={1}
                                        placeholder="Nama lengkap"
                                        className="w-full border-0 bg-transparent p-0 text-[15px] text-slate-900 shadow-none placeholder:text-slate-400 focus-visible:ring-0"
                                    />
                                </FieldShell>

                                <FieldShell
                                    label="Email"
                                    icon={<Mail className="size-[18px]" />}
                                    error={errors.email}
                                >
                                    <Input
                                        type="email"
                                        name="email"
                                        autoComplete="email"
                                        required
                                        tabIndex={2}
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
                                                    (value) => !value,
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
                                        autoComplete="new-password"
                                        required
                                        tabIndex={3}
                                        placeholder="Minimal 8 karakter"
                                        passwordrules={passwordRules}
                                        className="w-full border-0 bg-transparent p-0 text-[15px] text-slate-900 shadow-none placeholder:text-slate-400 focus-visible:ring-0"
                                    />
                                </FieldShell>

                                <FieldShell
                                    label="Konfirmasi kata sandi"
                                    icon={<Lock className="size-[18px]" />}
                                    error={errors.password_confirmation}
                                    trailing={
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowConfirmation(
                                                    (value) => !value,
                                                )
                                            }
                                            aria-label={
                                                showConfirmation
                                                    ? 'Sembunyikan'
                                                    : 'Tampilkan'
                                            }
                                            className="text-slate-400 transition hover:text-brand-600"
                                        >
                                            {showConfirmation ? (
                                                <EyeOff className="size-[18px]" />
                                            ) : (
                                                <Eye className="size-[18px]" />
                                            )}
                                        </button>
                                    }
                                >
                                    <Input
                                        type={
                                            showConfirmation
                                                ? 'text'
                                                : 'password'
                                        }
                                        name="password_confirmation"
                                        autoComplete="new-password"
                                        required
                                        tabIndex={4}
                                        placeholder="Ulangi kata sandi"
                                        passwordrules={passwordRules}
                                        className="w-full border-0 bg-transparent p-0 text-[15px] text-slate-900 shadow-none placeholder:text-slate-400 focus-visible:ring-0"
                                    />
                                </FieldShell>

                                <button
                                    type="submit"
                                    tabIndex={5}
                                    data-test="register-user-button"
                                    disabled={processing}
                                    className="relative mt-2 w-full rounded-xl bg-brand-600 py-3.5 text-[15px] font-semibold text-white transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-600/20 focus-visible:outline-none active:bg-brand-800"
                                >
                                    <span
                                        className={
                                            processing ? 'opacity-0' : ''
                                        }
                                    >
                                        Buat akun
                                    </span>
                                    {processing ? (
                                        <span className="absolute inset-0 grid place-items-center">
                                            <Spinner className="size-5 animate-spin" />
                                        </span>
                                    ) : null}
                                </button>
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
