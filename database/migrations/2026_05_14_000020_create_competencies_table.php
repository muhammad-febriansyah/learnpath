<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('competencies', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->nullable()->constrained()->cascadeOnDelete();
            $table->foreignId('parent_id')->nullable()->constrained('competencies')->nullOnDelete();
            $table->string('name');
            $table->string('code')->nullable();
            $table->string('category')->nullable();           // technical, behavioral, leadership
            $table->text('description')->nullable();
            $table->json('level_definitions')->nullable();    // {1: "Awareness", 2: "Basic", ...}
            $table->unsignedTinyInteger('max_level')->default(5);
            $table->timestamps();

            $table->index(['tenant_id', 'category']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('competencies');
    }
};
