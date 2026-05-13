<?php

namespace App\Models;

use Database\Factories\UserCompetencyProfileFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'user_id',
    'competency_id',
    'current_level',
    'target_level',
    'gap',
    'contributing_sources',
    'last_calculated_at',
])]
class UserCompetencyProfile extends Model
{
    /** @use HasFactory<UserCompetencyProfileFactory> */
    use HasFactory;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'current_level' => 'integer',
            'target_level' => 'integer',
            'gap' => 'integer',
            'contributing_sources' => 'array',
            'last_calculated_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function competency(): BelongsTo
    {
        return $this->belongsTo(Competency::class);
    }
}
