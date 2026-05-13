<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('questions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('question_bank_id')->nullable()->constrained()->cascadeOnDelete();
            $table->string('type');                              // multiple_choice, true_false, essay
            $table->text('content');
            $table->json('options')->nullable();                 // [{id, text, is_correct}]
            $table->text('explanation')->nullable();
            $table->string('difficulty')->default('medium');
            $table->unsignedInteger('points')->default(1);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('questions');
    }
};
