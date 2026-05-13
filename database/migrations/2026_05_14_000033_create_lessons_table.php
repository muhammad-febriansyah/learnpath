<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('lessons', function (Blueprint $table) {
            $table->id();
            $table->foreignId('module_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->text('description')->nullable();

            // type: video, embed_link, embed_youtube, scorm, document, quiz, assignment
            $table->string('type');
            $table->string('content_url')->nullable();
            // content_meta keys per type:
            //  - video        : {stream_id, hls_url, mp4_url, duration_sec}
            //  - embed_link   : {embed_url, allow_fullscreen}
            //  - embed_youtube: {youtube_video_id, start_at_sec}
            //  - scorm        : {scorm_version: "1.2"|"2004", manifest_path, entry_point, package_path}
            //  - document     : {page_count, file_size_bytes}
            $table->json('content_meta')->nullable();

            $table->unsignedInteger('order')->default(0);
            $table->unsignedInteger('duration_minutes')->default(0);

            $table->boolean('is_free_preview')->default(false);
            $table->boolean('is_mandatory')->default(true);

            $table->timestamps();

            $table->index(['module_id', 'order']);
            $table->index('type');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('lessons');
    }
};
