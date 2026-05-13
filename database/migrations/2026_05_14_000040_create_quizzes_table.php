<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('quizzes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lesson_id')->nullable()->constrained()->cascadeOnDelete();
            $table->foreignId('course_id')->nullable()->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->text('description')->nullable();

            // type: pre_test, post_test, quiz, final_assessment
            //  - pre_test         : assessment awal sebelum course/lesson, biasanya level-only, tidak gate cert
            //  - post_test        : assessment akhir untuk validasi pemahaman, tidak harus syarat cert
            //  - quiz             : quiz inline per lesson
            //  - final_assessment : ujian akhir, syarat cert (passing_grade gating)
            $table->string('type')->default('quiz');

            $table->unsignedInteger('time_limit_minutes')->nullable();
            $table->unsignedInteger('passing_grade')->default(70);
            $table->unsignedInteger('max_attempts')->default(3);
            $table->boolean('shuffle_questions')->default(true);
            $table->boolean('show_correct_answer')->default(false);

            // Untuk pre_test / post_test: kalau true, mandatory dijalankan sebelum/sesudah course
            $table->boolean('is_mandatory')->default(false);

            $table->timestamps();

            $table->index(['course_id', 'type']);
            $table->index('type');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('quizzes');
    }
};
