<?php

namespace App\Models;

use Database\Factories\LearningPathItemFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;

#[Fillable([
    'learning_path_id',
    'itemable_type',
    'itemable_id',
    'order',
    'is_mandatory',
])]
class LearningPathItem extends Model
{
    /** @use HasFactory<LearningPathItemFactory> */
    use HasFactory;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_mandatory' => 'boolean',
        ];
    }

    public function learningPath(): BelongsTo
    {
        return $this->belongsTo(LearningPath::class);
    }

    public function itemable(): MorphTo
    {
        return $this->morphTo();
    }
}
