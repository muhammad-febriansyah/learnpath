<?php

namespace App\Models;

use Database\Factories\OjtSubmissionFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'tenant_id',
    'user_id',
    'ojt_assignment_id',
    'enrollment_id',
    'supervisor_id',
    'status',
    'submitted_at',
    'assessed_at',
    'final_score',
    'supervisor_notes',
])]
class OjtSubmission extends Model
{
    /** @use HasFactory<OjtSubmissionFactory> */
    use HasFactory;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'submitted_at' => 'datetime',
            'assessed_at' => 'datetime',
            'final_score' => 'integer',
        ];
    }

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function ojtAssignment(): BelongsTo
    {
        return $this->belongsTo(OjtAssignment::class);
    }

    public function enrollment(): BelongsTo
    {
        return $this->belongsTo(Enrollment::class);
    }

    public function supervisor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'supervisor_id');
    }

    public function checklistItems(): HasMany
    {
        return $this->hasMany(OjtChecklistItem::class);
    }

    public function evidences(): HasMany
    {
        return $this->hasMany(OjtEvidence::class);
    }

    public function comments(): HasMany
    {
        return $this->hasMany(OjtComment::class);
    }
}
