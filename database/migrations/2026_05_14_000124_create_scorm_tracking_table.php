<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('scorm_tracking', function (Blueprint $table) {
            $table->id();
            $table->foreignId('enrollment_id')->constrained()->cascadeOnDelete();
            $table->foreignId('lesson_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();

            $table->string('scorm_version')->default('1.2');     // 1.2 atau 2004
            // CMI data utama (subset paling sering dipakai)
            $table->string('lesson_status')->nullable();         // not attempted, incomplete, completed, passed, failed (SCORM 1.2)
            $table->string('completion_status')->nullable();     // not attempted, incomplete, completed (SCORM 2004)
            $table->string('success_status')->nullable();        // unknown, passed, failed (SCORM 2004)
            $table->decimal('score_raw', 8, 2)->nullable();
            $table->decimal('score_min', 8, 2)->nullable();
            $table->decimal('score_max', 8, 2)->nullable();
            $table->decimal('score_scaled', 5, 4)->nullable();   // -1.0 .. 1.0 (SCORM 2004)

            // Session & state
            $table->string('total_time')->nullable();            // HHHH:MM:SS.SS format SCORM
            $table->string('session_time')->nullable();
            $table->string('location')->nullable();              // bookmark
            $table->longText('suspend_data')->nullable();        // serialized state SCORM
            $table->json('cmi_full')->nullable();                // dump full untuk debugging

            $table->timestamp('last_accessed_at')->nullable();
            $table->timestamps();

            $table->unique(['enrollment_id', 'lesson_id'], 'scorm_tracking_unique');
            $table->index(['user_id', 'lesson_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('scorm_tracking');
    }
};
