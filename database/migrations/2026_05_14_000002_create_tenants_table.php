<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tenants', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('subdomain')->nullable()->unique();
            $table->string('custom_domain')->nullable()->unique();
            $table->string('type');                          // b2b, partner, white_label
            $table->string('status')->default('active');     // active, suspended, trial
            $table->json('branding')->nullable();
            $table->json('settings')->nullable();
            $table->date('contract_start_at')->nullable();
            $table->date('contract_end_at')->nullable();
            $table->unsignedInteger('seat_quota')->default(0);
            $table->timestamps();
            $table->softDeletes();

            $table->index(['type', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tenants');
    }
};
