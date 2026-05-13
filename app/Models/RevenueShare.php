<?php

namespace App\Models;

use Database\Factories\RevenueShareFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'order_id',
    'instructor_id',
    'course_id',
    'order_amount',
    'gateway_fee',
    'net_amount',
    'share_percent',
    'instructor_share',
    'platform_share',
    'status',
    'available_at',
    'payout_id',
])]
class RevenueShare extends Model
{
    /** @use HasFactory<RevenueShareFactory> */
    use HasFactory;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'order_amount' => 'integer',
            'gateway_fee' => 'integer',
            'net_amount' => 'integer',
            'share_percent' => 'decimal:2',
            'instructor_share' => 'integer',
            'platform_share' => 'integer',
            'available_at' => 'datetime',
        ];
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function instructor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'instructor_id');
    }

    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }

    public function payout(): BelongsTo
    {
        return $this->belongsTo(Payout::class);
    }
}
