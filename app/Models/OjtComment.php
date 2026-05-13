<?php

namespace App\Models;

use Database\Factories\OjtCommentFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'ojt_submission_id',
    'user_id',
    'content',
    'action',
])]
class OjtComment extends Model
{
    /** @use HasFactory<OjtCommentFactory> */
    use HasFactory;

    public function ojtSubmission(): BelongsTo
    {
        return $this->belongsTo(OjtSubmission::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
