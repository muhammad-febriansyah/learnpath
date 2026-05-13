<?php

namespace App\Models;

use Database\Factories\OjtEvidenceFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'ojt_submission_id',
    'ojt_checklist_id',
    'type',
    'file_url',
    'description',
    'metadata',
])]
class OjtEvidence extends Model
{
    /** @use HasFactory<OjtEvidenceFactory> */
    use HasFactory;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'metadata' => 'array',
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
