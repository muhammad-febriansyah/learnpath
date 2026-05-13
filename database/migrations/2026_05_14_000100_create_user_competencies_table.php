<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('user_competencies', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->nullable()->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('competency_id')->constrained()->cascadeOnDelete();

            $table->unsignedTinyInteger('actual_level')->default(0);
            $table->string('source');                            // course, assessment, ojt, certificate, manual
            $table->morphs('sourceable');                        // pointer ke record sumber

            $table->decimal('score', 5, 2)->nullable();
            $table->timestamp('achieved_at');
            $table->timestamp('expires_at')->nullable();

            $table->timestamps();

            $table->index(['user_id', 'competency_id']);
            $table->index(['tenant_id', 'user_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('user_competencies');
    }
};
