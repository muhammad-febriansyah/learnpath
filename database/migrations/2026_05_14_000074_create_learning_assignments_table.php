<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('learning_assignments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->morphs('assignable');                        // Course, LearningPath
            $table->foreignId('assigned_by')->constrained('users');
            $table->string('source');                            // manual, position_based, gap_analysis
            $table->boolean('is_mandatory')->default(true);
            $table->date('due_at')->nullable();
            $table->string('status')->default('pending');        // pending, in_progress, completed, overdue
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'status']);
            $table->index(['tenant_id', 'status', 'due_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('learning_assignments');
    }
};
