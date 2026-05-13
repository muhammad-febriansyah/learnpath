<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('revenue_shares', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('instructor_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('course_id')->nullable()->constrained()->nullOnDelete();
            $table->unsignedBigInteger('order_amount');
            $table->unsignedBigInteger('gateway_fee')->default(0);
            $table->unsignedBigInteger('net_amount');
            $table->decimal('share_percent', 5, 2);
            $table->unsignedBigInteger('instructor_share');
            $table->unsignedBigInteger('platform_share');
            $table->string('status')->default('locked');         // locked, available, paid
            $table->timestamp('available_at')->nullable();
            $table->foreignId('payout_id')->nullable()->constrained()->nullOnDelete();
            $table->timestamps();

            $table->index(['instructor_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('revenue_shares');
    }
};
