<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('course_competencies', function (Blueprint $table) {
            $table->id();
            $table->foreignId('course_id')->constrained()->cascadeOnDelete();
            $table->foreignId('competency_id')->constrained()->cascadeOnDelete();
            $table->unsignedInteger('weight')->default(100);             // bobot 0-100
            $table->unsignedTinyInteger('target_level_after')->nullable();
            $table->timestamps();

            $table->unique(['course_id', 'competency_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('course_competencies');
    }
};
