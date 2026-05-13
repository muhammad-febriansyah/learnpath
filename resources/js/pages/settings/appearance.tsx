import { Head } from '@inertiajs/react';
import Heading from '@/components/heading';
import { edit as editAppearance } from '@/routes/appearance';

export default function Appearance() {
    return (
        <>
            <Head title="Appearance settings" />

            <h1 className="sr-only">Appearance settings</h1>

            <div className="space-y-6">
                <Heading
                    variant="small"
                    title="Appearance settings"
                    description="Tema gelap telah dinonaktifkan dan sistem sekarang selalu menggunakan mode terang."
                />
                <div className="rounded-2xl border border-brand-100 bg-white p-5 text-sm leading-7 text-slate-600">
                    Font sistem sekarang menggunakan{' '}
                    <span className="font-semibold text-slate-900">
                        Poppins
                    </span>{' '}
                    dan tampilan aplikasi dikunci ke mode terang untuk menjaga
                    konsistensi visual Learnpath.
                </div>
            </div>
        </>
    );
}

Appearance.layout = {
    breadcrumbs: [
        {
            title: 'Appearance settings',
            href: editAppearance(),
        },
    ],
};
