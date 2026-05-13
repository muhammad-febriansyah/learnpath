<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('learning_path_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('learning_path_id')->constrained()->cascadeOnDelete();
            $table->morphs('itemable');                          // Course, Quiz, OjtAssignment
            $table->unsignedInteger('order')->default(0);
            $table->boolean('is_mandatory')->default(true);
            $table->timestamps();

            $table->index(['learning_path_id', 'order']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('learning_path_items');
    }
};
