import { Form, Head } from '@inertiajs/react';
import { REGEXP_ONLY_DIGITS } from 'input-otp';
import { useMemo, useState } from 'react';
import InputError from '@/components/input-error';
import { AuthCard, AuthShell } from '@/components/auth-shell';
import { Input } from '@/components/ui/input';
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from '@/components/ui/input-otp';
import { OTP_MAX_LENGTH } from '@/hooks/use-two-factor-auth';
import { store } from '@/routes/two-factor/login';

export default function TwoFactorChallenge() {
    const [showRecoveryInput, setShowRecoveryInput] = useState(false);
    const [code, setCode] = useState('');

    const content = useMemo(() => {
        if (showRecoveryInput) {
            return {
                eyebrow: 'Mode recovery',
                title: 'Masukkan recovery code',
                description:
                    'Gunakan salah satu emergency recovery code untuk mengakses akun Anda.',
                toggle: 'masuk menggunakan kode autentikasi',
            };
        }

        return {
            eyebrow: 'Verifikasi tambahan',
            title: 'Masukkan authentication code',
            description:
                'Masukkan kode autentikasi dari aplikasi authenticator Anda untuk melanjutkan.',
            toggle: 'masuk menggunakan recovery code',
        };
    }, [showRecoveryInput]);

    return (
        <>
            <Head title="Two-factor authentication" />

            <AuthShell
                eyebrow={content.eyebrow}
                title={content.title}
                subtitle={content.description}
            >
                <AuthCard>
                    <Form
                        {...store.form()}
                        className="space-y-4"
                        resetOnError
                        resetOnSuccess={!showRecoveryInput}
                    >
                        {({ errors, processing, clearErrors }) => (
                            <>
                                {showRecoveryInput ? (
                                    <label className="block">
                                        <span className="mb-1.5 block text-[13px] font-medium text-slate-700">
                                            Recovery code
                                        </span>
                                        <div
                                            className={`rounded-xl bg-[var(--color-surface)] px-3.5 py-3 ring-1 transition ${
                                                errors.recovery_code
                                                    ? 'ring-rose-300 focus-within:ring-2 focus-within:ring-rose-400'
                                                    : 'ring-slate-200 focus-within:bg-white focus-within:ring-2 focus-within:ring-brand-600'
                                            }`}
                                        >
                                            <Input
                                                name="recovery_code"
                                                type="text"
                                                placeholder="Masukkan recovery code"
                                                autoFocus
                                                required
                                                className="w-full border-0 bg-transparent p-0 text-[15px] text-slate-900 shadow-none placeholder:text-slate-400 focus-visible:ring-0"
                                            />
                                        </div>
                                        <InputError
                                            message={errors.recovery_code}
                                            className="mt-1.5"
                                        />
                                    </label>
                                ) : (
                                    <div className="flex flex-col items-center justify-center space-y-3 text-center">
                                        <div className="flex w-full items-center justify-center">
                                            <InputOTP
                                                name="code"
                                                maxLength={OTP_MAX_LENGTH}
                                                value={code}
                                                onChange={(value) =>
                                                    setCode(value)
                                                }
                                                disabled={processing}
                                                pattern={REGEXP_ONLY_DIGITS}
                                                autoFocus
                                            >
                                                <InputOTPGroup>
                                                    {Array.from(
                                                        {
                                                            length: OTP_MAX_LENGTH,
                                                        },
                                                        (_, index) => (
                                                            <InputOTPSlot
                                                                key={index}
                                                                index={index}
                                                            />
                                                        ),
                                                    )}
                                                </InputOTPGroup>
                                            </InputOTP>
                                        </div>
                                        <InputError message={errors.code} />
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    className="w-full rounded-xl bg-brand-600 py-3.5 text-[15px] font-semibold text-white transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-600/20 focus-visible:outline-none active:bg-brand-800"
                                    disabled={processing}
                                >
                                    Lanjutkan
                                </button>

                                <div className="text-center text-sm text-slate-500">
                                    Atau{' '}
                                    <button
                                        type="button"
                                        className="cursor-pointer font-semibold text-brand-600 hover:text-brand-700"
                                        onClick={() => {
                                            setShowRecoveryInput(
                                                !showRecoveryInput,
                                            );
                                            clearErrors();
                                            setCode('');
                                        }}
                                    >
                                        {content.toggle}
                                    </button>
                                </div>
                            </>
                        )}
                    </Form>
                </AuthCard>
            </AuthShell>
        </>
    );
}
