<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ojt_comments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('ojt_submission_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->text('content');
            $table->string('action')->nullable();                // submit, request_revision, approve, reject
            $table->timestamps();

            $table->index('ojt_submission_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ojt_comments');
    }
};
