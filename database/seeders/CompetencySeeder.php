<?php

namespace Database\Seeders;

use App\Models\Competency;
use Illuminate\Database\Seeder;

class CompetencySeeder extends Seeder
{
    public function run(): void
    {
        // Global competencies (tenant_id null) — bisa dipakai semua tenant sebagai starter library
        $defaultLevels = [
            1 => 'Awareness',
            2 => 'Basic',
            3 => 'Intermediate',
            4 => 'Proficient',
            5 => 'Expert',
        ];

        $competencies = [
            // Technical
            ['code' => 'SELL',      'name' => 'Selling Skill',         'category' => 'technical',  'description' => 'Kemampuan menjual produk/jasa.'],
            ['code' => 'NEGO',      'name' => 'Negotiation',           'category' => 'technical',  'description' => 'Kemampuan negosiasi dengan klien dan stakeholder.'],
            ['code' => 'PRODKNOW',  'name' => 'Product Knowledge',     'category' => 'technical',  'description' => 'Pemahaman menyeluruh tentang produk/jasa.'],
            ['code' => 'RISK',      'name' => 'Risk Analysis',         'category' => 'technical',  'description' => 'Analisis dan mitigasi risiko.'],
            ['code' => 'DATA',      'name' => 'Data Analysis',         'category' => 'technical',  'description' => 'Pengolahan dan interpretasi data.'],
            ['code' => 'SQL',       'name' => 'SQL Query',             'category' => 'technical',  'description' => 'Penggunaan SQL untuk manipulasi data.'],
            ['code' => 'EXCEL',     'name' => 'Excel Advanced',        'category' => 'technical',  'description' => 'Penguasaan Excel level advanced.'],
            ['code' => 'COMPL',     'name' => 'Compliance Knowledge',  'category' => 'technical',  'description' => 'Pemahaman regulasi dan kepatuhan industri.'],

            // Behavioral / Soft
            ['code' => 'COMM',      'name' => 'Communication',         'category' => 'behavioral', 'description' => 'Komunikasi efektif lisan maupun tulisan.'],
            ['code' => 'CS',        'name' => 'Customer Service',      'category' => 'behavioral', 'description' => 'Pelayanan pelanggan yang berorientasi solusi.'],
            ['code' => 'PROBLEM',   'name' => 'Problem Solving',       'category' => 'behavioral', 'description' => 'Pemecahan masalah secara sistematis.'],
            ['code' => 'TEAM',      'name' => 'Teamwork',              'category' => 'behavioral', 'description' => 'Kolaborasi tim lintas fungsi.'],
            ['code' => 'INTEG',     'name' => 'Integrity',             'category' => 'behavioral', 'description' => 'Konsistensi etika dan kejujuran.'],

            // Leadership
            ['code' => 'LEAD',      'name' => 'Leadership',            'category' => 'leadership', 'description' => 'Kemampuan memimpin orang dan inisiatif.'],
            ['code' => 'TEAMMGT',   'name' => 'Team Management',       'category' => 'leadership', 'description' => 'Pengelolaan kinerja tim.'],
            ['code' => 'STRAT',     'name' => 'Strategic Thinking',    'category' => 'leadership', 'description' => 'Berpikir strategis jangka panjang.'],
            ['code' => 'COACH',     'name' => 'Coaching & Mentoring',  'category' => 'leadership', 'description' => 'Membimbing dan mengembangkan orang lain.'],
        ];

        foreach ($competencies as $competency) {
            Competency::updateOrCreate(
                ['code' => $competency['code'], 'tenant_id' => null],
                array_merge($competency, [
                    'level_definitions' => $defaultLevels,
                    'max_level' => 5,
                ]),
            );
        }
    }
}
