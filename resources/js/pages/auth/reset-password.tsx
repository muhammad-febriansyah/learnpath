import { Form, Head } from '@inertiajs/react';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { AuthCard, AuthShell } from '@/components/auth-shell';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { update } from '@/routes/password';

type Props = {
    token: string;
    email: string;
    passwordRules: string;
};

export default function ResetPassword({ token, email, passwordRules }: Props) {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmation, setShowConfirmation] = useState(false);

    return (
        <>
            <Head title="Reset password" />

            <AuthShell
                eyebrow="Pemulihan akun"
                title="Atur ulang kata sandi"
                subtitle="Masukkan kata sandi baru untuk menyelesaikan proses reset."
            >
                <AuthCard>
                    <Form
                        {...update.form()}
                        transform={(data) => ({ ...data, token, email })}
                        resetOnSuccess={['password', 'password_confirmation']}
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
                                        value={email}
                                        readOnly
                                        className="w-full border-0 bg-transparent p-0 text-[15px] text-slate-500 shadow-none focus-visible:ring-0"
                                    />
                                </FieldShell>

                                <FieldShell
                                    label="Kata sandi baru"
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
                                        autoFocus
                                        placeholder="Kata sandi baru"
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
                                        placeholder="Ulangi kata sandi"
                                        passwordrules={passwordRules}
                                        className="w-full border-0 bg-transparent p-0 text-[15px] text-slate-900 shadow-none placeholder:text-slate-400 focus-visible:ring-0"
                                    />
                                </FieldShell>

                                <button
                                    type="submit"
                                    className="relative mt-2 w-full rounded-xl bg-brand-600 py-3.5 text-[15px] font-semibold text-white transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-600/20 focus-visible:outline-none active:bg-brand-800"
                                    disabled={processing}
                                    data-test="reset-password-button"
                                >
                                    <span
                                        className={
                                            processing ? 'opacity-0' : ''
                                        }
                                    >
                                        Reset password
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
