<?php

namespace App\Models;

use Database\Factories\UserCompetencyFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;

#[Fillable([
    'tenant_id',
    'user_id',
    'competency_id',
    'actual_level',
    'source',
    'sourceable_type',
    'sourceable_id',
    'score',
    'achieved_at',
    'expires_at',
])]
class UserCompetency extends Model
{
    /** @use HasFactory<UserCompetencyFactory> */
    use HasFactory;

    protected $table = 'user_competencies';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'actual_level' => 'integer',
            'score' => 'decimal:2',
            'achieved_at' => 'datetime',
            'expires_at' => 'datetime',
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

    public function competency(): BelongsTo
    {
        return $this->belongsTo(Competency::class);
    }

    public function sourceable(): MorphTo
    {
        return $this->morphTo();
    }
}
