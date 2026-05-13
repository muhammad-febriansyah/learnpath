<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('enrollments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->nullable()->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('course_id')->constrained()->cascadeOnDelete();
            $table->foreignId('learning_path_id')->nullable()->constrained()->nullOnDelete();

            $table->string('source');                            // purchase, assigned, free
            $table->foreignId('order_id')->nullable()->constrained()->nullOnDelete();

            $table->string('status')->default('active');         // active, completed, expired, dropped
            $table->unsignedTinyInteger('progress_percent')->default(0);

            // Pre-test / post-test snapshot per enrollment (lihat memory project_lesson_quiz_types)
            $table->unsignedInteger('pre_test_score')->nullable();
            $table->unsignedInteger('post_test_score')->nullable();
            $table->timestamp('pre_test_taken_at')->nullable();
            $table->timestamp('post_test_taken_at')->nullable();

            $table->timestamp('started_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamp('expires_at')->nullable();

            $table->timestamps();

            $table->unique(['user_id', 'course_id']);
            $table->index(['tenant_id', 'status']);
            $table->index(['user_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('enrollments');
    }
};
