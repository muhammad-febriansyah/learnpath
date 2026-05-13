<?php

namespace App\Models;

use Database\Factories\CompetencyFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'tenant_id',
    'parent_id',
    'name',
    'code',
    'category',
    'description',
    'level_definitions',
    'max_level',
])]
class Competency extends Model
{
    /** @use HasFactory<CompetencyFactory> */
    use HasFactory;

    protected $table = 'competencies';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'level_definitions' => 'array',
            'max_level' => 'integer',
        ];
    }

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    public function parent(): BelongsTo
    {
        return $this->belongsTo(self::class, 'parent_id');
    }

    public function children(): HasMany
    {
        return $this->hasMany(self::class, 'parent_id');
    }

    public function positions(): BelongsToMany
    {
        return $this->belongsToMany(Position::class, 'position_competencies')
            ->withPivot(['target_level', 'is_mandatory'])
            ->withTimestamps();
    }

    public function courses(): BelongsToMany
    {
        return $this->belongsToMany(Course::class, 'course_competencies')
            ->withPivot(['weight', 'target_level_after'])
            ->withTimestamps();
    }

    public function userCompetencies(): HasMany
    {
        return $this->hasMany(UserCompetency::class);
    }

    public function userProfiles(): HasMany
    {
        return $this->hasMany(UserCompetencyProfile::class);
    }
}
