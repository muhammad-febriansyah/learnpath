<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ojt_checklist_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('ojt_submission_id')->constrained()->cascadeOnDelete();
            $table->foreignId('ojt_checklist_id')->constrained()->cascadeOnDelete();
            $table->boolean('is_completed')->default(false);
            $table->unsignedInteger('score')->nullable();
            $table->text('participant_notes')->nullable();
            $table->text('supervisor_notes')->nullable();
            $table->timestamps();

            $table->unique(['ojt_submission_id', 'ojt_checklist_id'], 'ojt_checklist_items_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ojt_checklist_items');
    }
};
