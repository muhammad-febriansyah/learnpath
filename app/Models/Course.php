<?php

namespace App\Models;

use Database\Factories\CourseFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable([
    'tenant_id',
    'category_id',
    'instructor_id',
    'title',
    'slug',
    'description',
    'cover_url',
    'preview_video_url',
    'level',
    'language',
    'duration_minutes',
    'visibility',
    'status',
    'price',
    'discount_price',
    'currency',
    'passing_grade',
    'has_certificate',
    'has_ojt',
    'has_pre_test',
    'has_post_test',
    'cert_validity_years',
    'learning_objectives',
    'requirements',
    'target_audience',
    'published_at',
])]
class Course extends Model
{
    /** @use HasFactory<CourseFactory> */
    use HasFactory, SoftDeletes;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'price' => 'integer',
            'discount_price' => 'integer',
            'duration_minutes' => 'integer',
            'passing_grade' => 'integer',
            'has_certificate' => 'boolean',
            'has_ojt' => 'boolean',
            'has_pre_test' => 'boolean',
            'has_post_test' => 'boolean',
            'cert_validity_years' => 'integer',
            'learning_objectives' => 'array',
            'requirements' => 'array',
            'target_audience' => 'array',
            'published_at' => 'datetime',
        ];
    }

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function instructor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'instructor_id');
    }

    public function modules(): HasMany
    {
        return $this->hasMany(Module::class)->orderBy('order');
    }

    public function lessons(): HasManyThrough
    {
        return $this->hasManyThrough(Lesson::class, Module::class);
    }

    public function quizzes(): HasMany
    {
        return $this->hasMany(Quiz::class);
    }

    public function preTest(): HasMany
    {
        return $this->hasMany(Quiz::class)->where('type', 'pre_test');
    }

    public function postTest(): HasMany
    {
        return $this->hasMany(Quiz::class)->where('type', 'post_test');
    }

    public function finalAssessment(): HasMany
    {
        return $this->hasMany(Quiz::class)->where('type', 'final_assessment');
    }

    public function enrollments(): HasMany
    {
        return $this->hasMany(Enrollment::class);
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(Review::class);
    }

    public function competencies(): BelongsToMany
    {
        return $this->belongsToMany(Competency::class, 'course_competencies')
            ->withPivot(['weight', 'target_level_after'])
            ->withTimestamps();
    }

    public function ojtAssignments(): HasMany
    {
        return $this->hasMany(OjtAssignment::class);
    }

    public function revenueShares(): HasMany
    {
        return $this->hasMany(RevenueShare::class);
    }
}
