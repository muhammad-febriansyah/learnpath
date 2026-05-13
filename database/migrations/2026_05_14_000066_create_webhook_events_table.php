<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('webhook_events', function (Blueprint $table) {
            $table->id();
            $table->string('provider');                          // pakasir, midtrans
            $table->string('event_type')->nullable();
            $table->string('idempotency_key')->unique();
            $table->json('payload');
            $table->json('headers')->nullable();
            $table->ipAddress('source_ip')->nullable();
            $table->timestamp('received_at');
            $table->timestamp('processed_at')->nullable();
            $table->string('result')->nullable();                // success, error
            $table->text('error_message')->nullable();
            $table->timestamps();

            $table->index(['provider', 'event_type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('webhook_events');
    }
};
