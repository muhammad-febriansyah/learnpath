<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('courses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->nullable()->constrained()->cascadeOnDelete();
            $table->foreignId('category_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('instructor_id')->nullable()->constrained('users')->nullOnDelete();

            $table->string('title');
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            $table->string('cover_url')->nullable();
            $table->string('preview_video_url')->nullable();

            $table->string('level')->default('beginner');     // beginner, intermediate, advanced
            $table->string('language', 8)->default('id');
            $table->unsignedInteger('duration_minutes')->default(0);

            $table->string('visibility')->default('public');  // public, private, tenant
            $table->string('status')->default('draft');       // draft, in_review, published, archived

            $table->unsignedBigInteger('price')->default(0);
            $table->unsignedBigInteger('discount_price')->nullable();
            $table->string('currency', 3)->default('IDR');

            $table->unsignedInteger('passing_grade')->default(70);
            $table->boolean('has_certificate')->default(true);
            $table->boolean('has_ojt')->default(false);
            $table->boolean('has_pre_test')->default(false);
            $table->boolean('has_post_test')->default(false);
            $table->unsignedSmallInteger('cert_validity_years')->nullable();

            $table->json('learning_objectives')->nullable();
            $table->json('requirements')->nullable();
            $table->json('target_audience')->nullable();

            $table->timestamp('published_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['tenant_id', 'status']);
            $table->index(['category_id', 'status']);
            $table->index(['visibility', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('courses');
    }
};
