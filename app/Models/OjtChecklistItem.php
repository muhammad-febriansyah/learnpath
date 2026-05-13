<?php

namespace App\Models;

use Database\Factories\OjtChecklistItemFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'ojt_submission_id',
    'ojt_checklist_id',
    'is_completed',
    'score',
    'participant_notes',
    'supervisor_notes',
])]
class OjtChecklistItem extends Model
{
    /** @use HasFactory<OjtChecklistItemFactory> */
    use HasFactory;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_completed' => 'boolean',
            'score' => 'integer',
        ];
    }

    public function ojtSubmission(): BelongsTo
    {
        return $this->belongsTo(OjtSubmission::class);
    }

    public function ojtChecklist(): BelongsTo
    {
        return $this->belongsTo(OjtChecklist::class);
    }

}
