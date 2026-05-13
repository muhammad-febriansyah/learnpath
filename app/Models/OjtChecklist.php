<?php

namespace App\Models;

use Database\Factories\OjtChecklistFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'ojt_assignment_id',
    'title',
    'description',
    'requires_evidence',
    'weight',
    'order',
])]
class OjtChecklist extends Model
{
    /** @use HasFactory<OjtChecklistFactory> */
    use HasFactory;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'requires_evidence' => 'boolean',
            'weight' => 'integer',
            'order' => 'integer',
        ];
    }

    public function ojtAssignment(): BelongsTo
    {
        return $this->belongsTo(OjtAssignment::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(OjtChecklistItem::class);
    }
}
