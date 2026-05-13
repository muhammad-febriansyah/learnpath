<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['name' => 'Sales & Marketing',     'slug' => 'sales-marketing',     'icon' => 'trending-up',    'order' => 1],
            ['name' => 'Customer Service',      'slug' => 'customer-service',    'icon' => 'headphones',     'order' => 2],
            ['name' => 'Leadership & Manajemen', 'slug' => 'leadership',         'icon' => 'users',          'order' => 3],
            ['name' => 'Soft Skill',            'slug' => 'soft-skill',          'icon' => 'message-square', 'order' => 4],
            ['name' => 'Teknologi & IT',        'slug' => 'teknologi-it',        'icon' => 'cpu',            'order' => 5],
            ['name' => 'Data & Analitik',       'slug' => 'data-analitik',       'icon' => 'bar-chart',      'order' => 6],
            ['name' => 'Keuangan & Akuntansi',  'slug' => 'keuangan-akuntansi',  'icon' => 'banknote',       'order' => 7],
            ['name' => 'Operasional',           'slug' => 'operasional',         'icon' => 'cog',            'order' => 8],
            ['name' => 'Compliance & Risiko',   'slug' => 'compliance-risiko',   'icon' => 'shield-check',   'order' => 9],
            ['name' => 'Bahasa',                'slug' => 'bahasa',               'icon' => 'languages',      'order' => 10],
            ['name' => 'Produktivitas',         'slug' => 'produktivitas',       'icon' => 'zap',            'order' => 11],
            ['name' => 'Health & Safety',       'slug' => 'health-safety',       'icon' => 'heart-pulse',    'order' => 12],
        ];

        foreach ($categories as $category) {
            Category::updateOrCreate(
                ['slug' => $category['slug']],
                $category,
            );
        }
    }
}
