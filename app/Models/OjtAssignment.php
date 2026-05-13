<?php

namespace App\Models;

use Database\Factories\OjtAssignmentFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'tenant_id',
    'course_id',
    'learning_path_id',
    'title',
    'description',
    'duration_days',
    'passing_score',
    'competencies',
])]
class OjtAssignment extends Model
{
    /** @use HasFactory<OjtAssignmentFactory> */
    use HasFactory;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'duration_days' => 'integer',
            'passing_score' => 'integer',
            'competencies' => 'array',
        ];
    }

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }

    public function learningPath(): BelongsTo
    {
        return $this->belongsTo(LearningPath::class);
    }

    public function checklists(): HasMany
    {
        return $this->hasMany(OjtChecklist::class)->orderBy('order');
    }

    public function submissions(): HasMany
    {
        return $this->hasMany(OjtSubmission::class);
    }
}
