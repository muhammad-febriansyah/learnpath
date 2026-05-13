import { Form, Head } from '@inertiajs/react';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { AuthCard, AuthShell } from '@/components/auth-shell';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { store } from '@/routes/password/confirm';

export default function ConfirmPassword() {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <>
            <Head title="Konfirmasi password" />

            <AuthShell
                eyebrow="Area aman"
                title="Konfirmasi kata sandi"
                subtitle="Halaman ini memerlukan verifikasi password sebelum Anda bisa melanjutkan."
            >
                <AuthCard>
                    <Form
                        {...store.form()}
                        resetOnSuccess={['password']}
                        className="space-y-4"
                    >
                        {({ processing, errors }) => (
                            <>
                                <label className="block">
                                    <Label className="mb-1.5 block text-[13px] font-medium text-slate-700">
                                        Kata sandi
                                    </Label>
                                    <div
                                        className={`group flex items-center gap-3 rounded-xl bg-[var(--color-surface)] px-3.5 py-3 ring-1 transition ${
                                            errors.password
                                                ? 'ring-rose-300 focus-within:ring-2 focus-within:ring-rose-400'
                                                : 'ring-slate-200 focus-within:bg-white focus-within:ring-2 focus-within:ring-brand-600'
                                        }`}
                                    >
                                        <Lock className="size-[18px] shrink-0 text-slate-400 group-focus-within:text-brand-600" />
                                        <Input
                                            id="password"
                                            name="password"
                                            type={
                                                showPassword
                                                    ? 'text'
                                                    : 'password'
                                            }
                                            placeholder="Masukkan kata sandi"
                                            autoComplete="current-password"
                                            autoFocus
                                            className="w-full border-0 bg-transparent p-0 text-[15px] text-slate-900 shadow-none placeholder:text-slate-400 focus-visible:ring-0"
                                        />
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
                                    </div>
                                    <InputError
                                        message={errors.password}
                                        className="mt-1.5"
                                    />
                                </label>

                                <button
                                    className="relative mt-2 w-full rounded-xl bg-brand-600 py-3.5 text-[15px] font-semibold text-white transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-600/20 focus-visible:outline-none active:bg-brand-800"
                                    disabled={processing}
                                    data-test="confirm-password-button"
                                >
                                    <span
                                        className={
                                            processing ? 'opacity-0' : ''
                                        }
                                    >
                                        Konfirmasi password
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
