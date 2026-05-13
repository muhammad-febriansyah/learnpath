<?php

namespace App\Models;

use Database\Factories\ScormTrackingFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'enrollment_id',
    'lesson_id',
    'user_id',
    'scorm_version',
    'lesson_status',
    'completion_status',
    'success_status',
    'score_raw',
    'score_min',
    'score_max',
    'score_scaled',
    'total_time',
    'session_time',
    'location',
    'suspend_data',
    'cmi_full',
    'last_accessed_at',
])]
class ScormTracking extends Model
{
    /** @use HasFactory<ScormTrackingFactory> */
    use HasFactory;

    protected $table = 'scorm_tracking';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'score_raw' => 'decimal:2',
            'score_min' => 'decimal:2',
            'score_max' => 'decimal:2',
            'score_scaled' => 'decimal:4',
            'cmi_full' => 'array',
            'last_accessed_at' => 'datetime',
        ];
    }

    public function enrollment(): BelongsTo
    {
        return $this->belongsTo(Enrollment::class);
    }

    public function lesson(): BelongsTo
    {
        return $this->belongsTo(Lesson::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
