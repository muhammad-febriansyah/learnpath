<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ojt_checklists', function (Blueprint $table) {
            $table->id();
            $table->foreignId('ojt_assignment_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->text('description')->nullable();
            $table->boolean('requires_evidence')->default(true);
            $table->unsignedInteger('weight')->default(1);
            $table->unsignedInteger('order')->default(0);
            $table->timestamps();

            $table->index(['ojt_assignment_id', 'order']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ojt_checklists');
    }
};
