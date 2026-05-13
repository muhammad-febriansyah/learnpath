<?php

namespace Database\Seeders;

use App\Models\Tenant;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RolePermissionSeeder extends Seeder
{
    /**
     * Permission list — group.action format. Permission bersifat global (tidak per tenant);
     * yang per tenant adalah role-nya.
     *
     * @var array<int, string>
     */
    private array $permissions = [
        // Catalog
        'courses.view', 'courses.create', 'courses.update', 'courses.delete', 'courses.publish', 'courses.review',
        'modules.manage', 'lessons.manage',
        'categories.manage',

        // Assessment
        'quizzes.view', 'quizzes.manage', 'quizzes.grade',
        'question-banks.manage',

        // Learning
        'enrollments.view', 'enrollments.create', 'enrollments.cancel',
        'learning-paths.view', 'learning-paths.manage',
        'learning-assignments.view', 'learning-assignments.assign',
        'lesson-progress.update',

        // OJT
        'ojt.view', 'ojt.assign', 'ojt.work', 'ojt.assess', 'ojt.approve', 'ojt.comment',

        // Corporate
        'employees.view', 'employees.create', 'employees.update', 'employees.delete', 'employees.import',
        'departments.manage', 'branches.manage', 'positions.manage',

        // Skill Matrix
        'competencies.view', 'competencies.manage',
        'position-competencies.view', 'position-competencies.update',
        'course-competencies.view', 'course-competencies.update',
        'skill-matrix.view', 'skill-matrix.export',
        'gap-analysis.view',

        // Payment & Finance
        'orders.view', 'orders.cancel',
        'payments.view', 'payments.refund',
        'vouchers.manage',
        'subscriptions.view', 'subscriptions.manage',
        'revenue-shares.view',
        'payouts.view', 'payouts.request', 'payouts.approve', 'payouts.transfer',

        // Certificate
        'certificates.view', 'certificates.issue', 'certificates.revoke',
        'certificate-templates.manage',

        // Tenant management
        'tenants.view', 'tenants.create', 'tenants.update', 'tenants.suspend',
        'tenant-branding.update', 'tenant-settings.update',

        // User & Role
        'users.view', 'users.create', 'users.update', 'users.delete', 'users.invite',
        'roles.view', 'roles.assign', 'roles.manage',

        // Instructor
        'instructor-applications.view', 'instructor-applications.approve',
        'instructor-profile.update',

        // Support & Analytics
        'support-tickets.view', 'support-tickets.update', 'support-tickets.assign', 'support-tickets.resolve',
        'audit-logs.view',
        'analytics.view',
        'feature-flags.manage',
        'reviews.view', 'reviews.moderate',
    ];

    /**
     * Map role → permissions (kalau '*' artinya semua).
     *
     * @var array<string, array<int, string>|string>
     */
    private array $roleMatrix = [
        'super_admin' => '*',

        'tenant_admin' => [
            'courses.*', 'modules.*', 'lessons.*', 'categories.*',
            'quizzes.*', 'question-banks.*',
            'enrollments.*', 'learning-paths.*', 'learning-assignments.*', 'lesson-progress.*',
            'ojt.*',
            'employees.*', 'departments.*', 'branches.*', 'positions.*',
            'competencies.*', 'position-competencies.*', 'course-competencies.*', 'skill-matrix.*', 'gap-analysis.*',
            'orders.*', 'payments.view', 'vouchers.*', 'subscriptions.*',
            'certificates.*', 'certificate-templates.*',
            'tenant-branding.*', 'tenant-settings.*',
            'users.*', 'roles.view', 'roles.assign',
            'instructor-applications.*',
            'support-tickets.*', 'analytics.view', 'audit-logs.view',
            'reviews.*',
        ],

        'hr' => [
            'employees.*', 'departments.manage', 'branches.manage', 'positions.manage',
            'learning-assignments.*', 'enrollments.view',
            'competencies.view', 'position-competencies.*', 'course-competencies.view',
            'skill-matrix.view', 'skill-matrix.export', 'gap-analysis.view',
            'ojt.view', 'ojt.assign',
            'certificates.view',
            'users.view', 'users.invite',
            'analytics.view',
        ],

        'manager' => [
            'employees.view',
            'enrollments.view', 'learning-assignments.view',
            'skill-matrix.view', 'gap-analysis.view',
            'ojt.view',
            'certificates.view',
            'analytics.view',
        ],

        'supervisor' => [
            'employees.view',
            'enrollments.view',
            'ojt.view', 'ojt.assess', 'ojt.approve', 'ojt.comment',
            'skill-matrix.view',
        ],

        'instructor' => [
            'courses.view', 'courses.create', 'courses.update',
            'modules.manage', 'lessons.manage',
            'quizzes.view', 'quizzes.manage', 'quizzes.grade',
            'question-banks.manage',
            'course-competencies.view', 'course-competencies.update',
            'enrollments.view',
            'revenue-shares.view',
            'payouts.view', 'payouts.request',
            'instructor-profile.update',
            'analytics.view',
        ],

        'reviewer' => [
            'courses.view', 'courses.review',
            'modules.manage', 'lessons.manage',
            'quizzes.view',
        ],

        'finance' => [
            'orders.view', 'payments.view', 'payments.refund',
            'vouchers.manage', 'subscriptions.view',
            'revenue-shares.view',
            'payouts.view', 'payouts.approve', 'payouts.transfer',
            'analytics.view',
        ],

        'support' => [
            'support-tickets.*',
            'orders.view', 'enrollments.view', 'certificates.view',
            'users.view',
        ],

        'peserta' => [
            'courses.view',
            'enrollments.view', 'enrollments.create',
            'lesson-progress.update',
            'quizzes.view',
            'ojt.view', 'ojt.work', 'ojt.comment',
            'certificates.view',
            'reviews.view',
            'skill-matrix.view',
        ],
    ];

    public function run(): void
    {
        $registrar = app(PermissionRegistrar::class);

        // 1. Create permissions (global — no team)
        foreach ($this->permissions as $name) {
            Permission::findOrCreate($name, 'web');
        }

        DB::transaction(function () use ($registrar) {
            // 2. Super admin role — global (team_id = null)
            $registrar->setPermissionsTeamId(null);
            $superAdminRole = Role::findOrCreate('super_admin', 'web');
            $superAdminRole->syncPermissions(Permission::all());

            // 3. Roles per tenant
            $tenants = Tenant::query()->get();
            foreach ($tenants as $tenant) {
                $registrar->setPermissionsTeamId($tenant->id);

                foreach ($this->roleMatrix as $roleName => $patterns) {
                    if ($roleName === 'super_admin') {
                        continue;
                    }

                    $role = Role::findOrCreate($roleName, 'web');
                    $permissionNames = $this->expandPatterns($patterns);
                    $role->syncPermissions($permissionNames);
                }
            }

            // 4. Assign role ke user demo
            $tenant = Tenant::where('slug', 'demo-corp')->first();
            if ($tenant) {
                $registrar->setPermissionsTeamId($tenant->id);

                $assignments = [
                    'admin@demo.local'      => 'tenant_admin',
                    'hr@demo.local'         => 'hr',
                    'supervisor@demo.local' => 'supervisor',
                    'peserta@demo.local'    => 'peserta',
                ];

                foreach ($assignments as $email => $roleName) {
                    $user = User::where('email', $email)->first();
                    if ($user && ! $user->hasRole($roleName)) {
                        $user->assignRole($roleName);
                    }
                }
            }

            // Reset team context
            $registrar->setPermissionsTeamId(null);
        });
    }

    /**
     * @param  array<int, string>|string  $patterns
     * @return array<int, string>
     */
    private function expandPatterns(array|string $patterns): array
    {
        if ($patterns === '*') {
            return $this->permissions;
        }

        $result = [];
        foreach ($patterns as $pattern) {
            if (! str_ends_with($pattern, '.*')) {
                $result[] = $pattern;
                continue;
            }

            $prefix = substr($pattern, 0, -2);
            foreach ($this->permissions as $perm) {
                if (str_starts_with($perm, $prefix.'.')) {
                    $result[] = $perm;
                }
            }
        }

        return array_values(array_unique($result));
    }
}
