<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ojt_evidences', function (Blueprint $table) {
            $table->id();
            $table->foreignId('ojt_submission_id')->constrained()->cascadeOnDelete();
            $table->foreignId('ojt_checklist_id')->nullable()->constrained()->nullOnDelete();
            $table->string('type');                              // photo, video, document, note, link
            $table->string('file_url')->nullable();
            $table->text('description')->nullable();
            $table->json('metadata')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ojt_evidences');
    }
};
