<?php

namespace Database\Seeders;

use App\Models\Branch;
use App\Models\Competency;
use App\Models\Department;
use App\Models\Employee;
use App\Models\Position;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class TenantDemoSeeder extends Seeder
{
    public function run(): void
    {
        DB::transaction(function () {
            $tenant = Tenant::updateOrCreate(
                ['slug' => 'demo-corp'],
                [
                    'name' => 'Demo Corp',
                    'subdomain' => 'demo',
                    'type' => 'b2b',
                    'status' => 'trial',
                    'seat_quota' => 50,
                    'branding' => [
                        'primary_color' => '#2563eb',
                        'logo_url' => null,
                    ],
                    'contract_start_at' => now()->toDateString(),
                    'contract_end_at' => now()->addYear()->toDateString(),
                ],
            );

            $admin = User::updateOrCreate(
                ['email' => 'admin@demo.local'],
                [
                    'name' => 'Admin Demo Corp',
                    'phone' => '081200000001',
                    'password' => Hash::make('password'),
                    'email_verified_at' => now(),
                ],
            );

            $hr = User::updateOrCreate(
                ['email' => 'hr@demo.local'],
                [
                    'name' => 'HR Demo Corp',
                    'phone' => '081200000002',
                    'password' => Hash::make('password'),
                    'email_verified_at' => now(),
                ],
            );

            $supervisor = User::updateOrCreate(
                ['email' => 'supervisor@demo.local'],
                [
                    'name' => 'Supervisor Sales',
                    'phone' => '081200000003',
                    'password' => Hash::make('password'),
                    'email_verified_at' => now(),
                ],
            );

            $peserta = User::updateOrCreate(
                ['email' => 'peserta@demo.local'],
                [
                    'name' => 'Andi Karyawan',
                    'phone' => '081200000004',
                    'password' => Hash::make('password'),
                    'email_verified_at' => now(),
                ],
            );

            $tenant->users()->syncWithoutDetaching([
                $admin->id      => ['role' => 'tenant_admin', 'status' => 'active', 'joined_at' => now()],
                $hr->id         => ['role' => 'hr',           'status' => 'active', 'joined_at' => now()],
                $supervisor->id => ['role' => 'supervisor',   'status' => 'active', 'joined_at' => now()],
                $peserta->id    => ['role' => 'peserta',      'status' => 'active', 'joined_at' => now()],
            ]);

            $branch = Branch::updateOrCreate(
                ['tenant_id' => $tenant->id, 'code' => 'HO'],
                ['name' => 'Head Office', 'address' => 'Jakarta'],
            );

            $deptSales = Department::updateOrCreate(
                ['tenant_id' => $tenant->id, 'code' => 'SLS'],
                ['name' => 'Sales'],
            );

            $deptOps = Department::updateOrCreate(
                ['tenant_id' => $tenant->id, 'code' => 'OPS'],
                ['name' => 'Operasional'],
            );

            $posAO = Position::updateOrCreate(
                ['tenant_id' => $tenant->id, 'code' => 'AO'],
                [
                    'department_id' => $deptSales->id,
                    'name' => 'Account Officer',
                    'level' => 2,
                ],
            );

            $posMgr = Position::updateOrCreate(
                ['tenant_id' => $tenant->id, 'code' => 'SLS-MGR'],
                [
                    'department_id' => $deptSales->id,
                    'name' => 'Sales Manager',
                    'level' => 4,
                ],
            );

            // Target kompetensi untuk posisi Account Officer
            $sellCompetencies = Competency::whereNull('tenant_id')
                ->whereIn('code', ['SELL', 'PRODKNOW', 'CS', 'COMM', 'COMPL'])
                ->get()
                ->keyBy('code');

            $posAO->competencies()->syncWithoutDetaching([
                $sellCompetencies['SELL']->id     => ['target_level' => 4, 'is_mandatory' => true],
                $sellCompetencies['PRODKNOW']->id => ['target_level' => 4, 'is_mandatory' => true],
                $sellCompetencies['CS']->id       => ['target_level' => 4, 'is_mandatory' => true],
                $sellCompetencies['COMM']->id     => ['target_level' => 3, 'is_mandatory' => true],
                $sellCompetencies['COMPL']->id    => ['target_level' => 5, 'is_mandatory' => true],
            ]);

            // Employee records — supervisor dulu, baru subordinates
            $supervisorEmp = Employee::updateOrCreate(
                ['tenant_id' => $tenant->id, 'user_id' => $supervisor->id],
                [
                    'position_id' => $posMgr->id,
                    'department_id' => $deptSales->id,
                    'branch_id' => $branch->id,
                    'employee_id' => 'EMP-001',
                    'hired_at' => now()->subYears(3)->toDateString(),
                    'status' => 'active',
                ],
            );

            Employee::updateOrCreate(
                ['tenant_id' => $tenant->id, 'user_id' => $peserta->id],
                [
                    'position_id' => $posAO->id,
                    'department_id' => $deptSales->id,
                    'branch_id' => $branch->id,
                    'supervisor_id' => $supervisorEmp->id,
                    'employee_id' => 'EMP-002',
                    'hired_at' => now()->subMonths(6)->toDateString(),
                    'status' => 'active',
                ],
            );
        });
    }
}
