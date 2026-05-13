<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('instructor_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('partner_tenant_id')->nullable()->constrained('tenants')->nullOnDelete();
            $table->string('display_name');
            $table->text('bio')->nullable();
            $table->string('expertise')->nullable();
            $table->json('social_links')->nullable();
            $table->string('status')->default('pending');         // pending, approved, suspended, rejected
            $table->timestamp('approved_at')->nullable();
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->decimal('revenue_share_percent', 5, 2)->default(70.00);
            $table->timestamps();

            $table->index(['user_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('instructor_profiles');
    }
};
