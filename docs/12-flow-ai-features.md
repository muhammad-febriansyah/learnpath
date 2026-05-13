# 12 — Flow AI Features

> AI di LearnPath adalah **value-add layer** di atas core LMS. Bukan core dependency — sistem harus tetap jalan kalau AI provider down. Setiap output AI yang berdampak formal wajib **human review**.

## Prinsip Desain AI

1. **Grounded, bukan generative-only.** AI selalu di-anchor ke konten/data real (RAG), bukan hallucinate dari training data.
2. **Provider-agnostic.** Implementasi pakai abstraction `AIManager` supaya bisa swap antara OpenAI, Anthropic, Gemini.
3. **Token budget aware.** Setiap call AI tercatat: provider, model, input_tokens, output_tokens, cost.
4. **Cached & idempotent.** Prompt yang sama → cached response (TTL 7 hari).
5. **Human in the loop.** Output formal (cert, skill assessment, learning path recommendation) wajib di-review manusia sebelum dianggap final.
6. **Source citation.** Untuk RAG output (Tutor, Q&A), tampilkan source dengan link/page reference.

## 34 AI Features (F-097 sampai F-130)

Dikelompokkan ke 5 kategori prioritas:

### Tier 1 — MVP AI (ROI jelas, dampak langsung)
| ID | Fitur | Use Case |
|----|-------|----------|
| F-097 | AI Quiz Generator | Generate quiz dari content lesson — hemat waktu instructor |
| F-098 | AI Course Outline Generator | Generate silabus dari topik — bantu instructor mulai |
| F-099 | AI Tutor (RAG) | Q&A peserta tentang lesson, ground ke materi |
| F-100 | AI Skill Gap Analyzer | Generate explanation gap + rekomen action |
| F-101 | AI Content Summarizer | Ringkasan lesson untuk peserta review |

### Tier 2 — Course Quality
| ID | Fitur | Use Case |
|----|-------|----------|
| F-102 | AI Content Quality Check | Review otomatis sebelum publish |
| F-103 | AI Plagiarism Detector | Cek konten duplikasi |
| F-104 | AI Caption Generator | Auto caption untuk video |
| F-105 | AI Translation | Course ID → EN |
| F-106 | AI Difficulty Estimator | Estimate difficulty dari content |

### Tier 3 — Learner Experience
| ID | Fitur | Use Case |
|----|-------|----------|
| F-107 | AI Study Companion | Personalized study plan |
| F-108 | AI Concept Explainer | "Jelaskan dengan analogi" |
| F-109 | AI Practice Generator | Bikin latihan tambahan |
| F-110 | AI Note Summarizer | Ringkas catatan peserta |
| F-111 | AI Flashcard Generator | Bikin flashcard dari lesson |

### Tier 4 — HR & Skill Matrix
| ID | Fitur | Use Case |
|----|-------|----------|
| F-112 | AI Learning Path Generator | Generate path dari gap |
| F-113 | AI Position JD Generator | Bikin JD dari kompetensi target |
| F-114 | AI Onboarding Plan | Generate plan 30/60/90 hari |
| F-115 | AI Performance Insights | Insight tren tim |
| F-116 | AI Coaching Suggestions | Saran coaching untuk supervisor |

### Tier 5 — OJT & Assessment
| ID | Fitur | Use Case |
|----|-------|----------|
| F-117 | AI Rubric Generator | Generate rubric OJT dari competency |
| F-118 | AI Essay Grader | Bantu grading essay (human review wajib) |
| F-119 | AI OJT Evidence Validator | Cek apakah evidence sesuai checklist |
| F-120 | AI Interview Question Generator | Untuk assessment kompetensi |
| F-121 | AI Code Reviewer | Untuk course teknis |

### Tier 6 — Platform & Ops
| ID | Fitur | Use Case |
|----|-------|----------|
| F-122 | AI Support Chatbot | Tier 1 support |
| F-123 | AI Sales Lead Qualifier | Score lead B2B |
| F-124 | AI Course Recommender | Recommender berbasis behavior |
| F-125 | AI Email Subject Optimizer | A/B subject email |
| F-126 | AI Churn Predictor | Predict subscriber churn |
| F-127 | AI Fraud Detector | Detect fake review/cheating |
| F-128 | AI Voice Tutor | TTS untuk lesson audio |
| F-129 | AI Sign Language Avatar | Untuk inclusive learning |
| F-130 | AI Persona Customization | Tutor persona |

## AIManager — Pattern

```php
// app/Services/AI/AIManager.php

namespace App\Services\AI;

use App\Services\AI\Providers\AIProviderInterface;
use App\Services\AI\Providers\AnthropicProvider;
use App\Services\AI\Providers\OpenAIProvider;
use App\Services\AI\Providers\GeminiProvider;

final class AIManager
{
    /** @var array<string, AIProviderInterface> */
    private array $resolved = [];

    public function provider(?string $name = null): AIProviderInterface
    {
        $name ??= config('services.ai.default', 'anthropic');

        return $this->resolved[$name] ??= match ($name) {
            'anthropic' => new AnthropicProvider(
                apiKey: config('services.anthropic.api_key'),
                defaultModel: 'claude-sonnet-4-5',
            ),
            'openai' => new OpenAIProvider(
                apiKey: config('services.openai.api_key'),
                defaultModel: 'gpt-4o-mini',
            ),
            'gemini' => new GeminiProvider(
                apiKey: config('services.gemini.api_key'),
                defaultModel: 'gemini-2.0-flash',
            ),
            default => throw new \InvalidArgumentException("Provider {$name} not supported"),
        };
    }
}
```

```php
// app/Services/AI/Providers/AIProviderInterface.php

namespace App\Services\AI\Providers;

use App\Services\AI\DTOs\AIRequest;
use App\Services\AI\DTOs\AIResponse;

interface AIProviderInterface
{
    public function complete(AIRequest $request): AIResponse;

    public function embed(string $text): array;

    public function name(): string;
}
```

```php
// app/Services/AI/DTOs/AIRequest.php

namespace App\Services\AI\DTOs;

final readonly class AIRequest
{
    public function __construct(
        public string $systemPrompt,
        public array $messages,          // [{role: 'user', content: '...'}]
        public ?string $model = null,
        public float $temperature = 0.3,
        public int $maxTokens = 2000,
        public ?string $responseFormat = null,  // 'json' kalau butuh JSON
        public ?array $tools = null,
        public ?string $useCase = null,         // untuk logging & analytics
    ) {}
}

// app/Services/AI/DTOs/AIResponse.php

final readonly class AIResponse
{
    public function __construct(
        public string $content,
        public string $provider,
        public string $model,
        public int $inputTokens,
        public int $outputTokens,
        public float $costUsd,
        public array $raw = [],
    ) {}

    public function asJson(): array
    {
        return json_decode($this->content, true) ?? [];
    }
}
```

## Logging Table

```php
Schema::create('ai_logs', function (Blueprint $table) {
    $table->id();
    $table->foreignId('tenant_id')->nullable()->constrained()->cascadeOnDelete();
    $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
    $table->string('use_case');                       // quiz_generator, tutor_rag, etc
    $table->string('provider');
    $table->string('model');
    $table->float('temperature');
    $table->unsignedInteger('input_tokens');
    $table->unsignedInteger('output_tokens');
    $table->decimal('cost_usd', 10, 6);
    $table->string('prompt_hash')->index();
    $table->json('messages')->nullable();
    $table->text('response')->nullable();
    $table->morphs('subjectable');                    // pointer ke entity yg related
    $table->string('status')->default('completed');   // completed, error
    $table->text('error_message')->nullable();
    $table->timestamp('human_reviewed_at')->nullable();
    $table->foreignId('reviewed_by')->nullable()->constrained('users');
    $table->timestamps();

    $table->index(['tenant_id', 'use_case']);
    $table->index('created_at');
});
```

## F-097: AI Quiz Generator (Full Implementation)

### Use Case
Instructor sedang upload lesson video tentang "Dasar Negotiation". Klik "Generate Quiz" → AI bikin 5 multiple choice + 2 essay berdasarkan konten lesson. Instructor review & edit sebelum simpan.

### Flow

```
┌──────────────────────┐
│ 1. Instructor klik   │  Button "Generate Quiz" di lesson page
│    Generate          │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│ 2. Extract content   │  • Untuk video: transcript dari Cloudflare Stream
│    dari lesson       │  • Untuk PDF: text extract
│                      │  • Untuk markdown: as-is
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│ 3. Call AIManager    │  Provider: anthropic / openai
│    dengan structured │  Response format: JSON
│    prompt            │  Schema strict
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│ 4. Parse & validate  │  JSON schema validation
│    output            │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│ 5. Tampilkan         │  Editable preview dengan list
│    preview ke        │  pertanyaan + opsi + jawaban
│    instructor        │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│ 6. Instructor edit   │  Save → bikin Quiz + Questions
│    & simpan          │  ai_logs.human_reviewed_at = now()
└──────────────────────┘
```

### Controller

```php
// app/Http/Controllers/Partner/AIQuizGeneratorController.php

public function generate(GenerateQuizRequest $request, Lesson $lesson)
{
    $this->authorize('update', $lesson->module->course);

    $content = app(LessonContentExtractor::class)->extract($lesson);

    abort_if(strlen($content) < 100, 422, 'Konten terlalu pendek untuk generate quiz.');

    $generator = app(QuizGenerator::class);
    $result = $generator->generate(
        content: $content,
        lesson: $lesson,
        numQuestions: $request->num_questions ?? 5,
        difficulty: $request->difficulty ?? 'medium',
        types: $request->types ?? ['multiple_choice'],
    );

    return Inertia::render('partner/ai-tools/quiz-preview', [
        'lesson'     => LessonResource::make($lesson),
        'questions'  => $result['questions'],
        'aiLogId'    => $result['ai_log_id'],
    ]);
}

public function accept(AcceptGeneratedQuizRequest $request, Lesson $lesson)
{
    $this->authorize('update', $lesson->module->course);

    DB::transaction(function () use ($request, $lesson) {
        $quiz = Quiz::create([
            'lesson_id'      => $lesson->id,
            'course_id'      => $lesson->module->course_id,
            'title'          => $request->title,
            'type'           => 'quiz',
            'passing_grade'  => $request->passing_grade ?? 70,
            'max_attempts'   => $request->max_attempts ?? 3,
        ]);

        foreach ($request->questions as $order => $q) {
            $question = Question::create([
                'type'        => $q['type'],
                'content'     => $q['content'],
                'options'     => $q['options'] ?? null,
                'explanation' => $q['explanation'] ?? null,
                'difficulty'  => $q['difficulty'] ?? 'medium',
                'points'      => $q['points'] ?? 1,
            ]);

            $quiz->questions()->attach($question->id, ['order' => $order]);
        }

        // Mark AI log as reviewed
        AILog::find($request->ai_log_id)?->update([
            'human_reviewed_at' => now(),
            'reviewed_by'       => auth()->id(),
        ]);
    });

    return redirect()->route('partner.lessons.edit', $lesson)
        ->with('success', 'Quiz berhasil dibuat dari AI.');
}
```

### Service: QuizGenerator

```php
// app/Services/AI/UseCases/QuizGenerator.php

namespace App\Services\AI\UseCases;

use App\Models\AILog;
use App\Models\Lesson;
use App\Services\AI\AIManager;
use App\Services\AI\DTOs\AIRequest;

final class QuizGenerator
{
    public function __construct(private readonly AIManager $aiManager) {}

    public function generate(
        string $content,
        Lesson $lesson,
        int $numQuestions = 5,
        string $difficulty = 'medium',
        array $types = ['multiple_choice'],
    ): array {
        $systemPrompt = $this->buildSystemPrompt($numQuestions, $difficulty, $types);
        $userMessage = $this->buildUserMessage($content, $lesson);

        $response = $this->aiManager->provider()->complete(new AIRequest(
            systemPrompt: $systemPrompt,
            messages: [['role' => 'user', 'content' => $userMessage]],
            temperature: 0.5,
            maxTokens: 3000,
            responseFormat: 'json',
            useCase: 'quiz_generator',
        ));

        $parsed = $response->asJson();
        $this->validateOutput($parsed);

        // Log
        $log = AILog::create([
            'user_id'          => auth()->id(),
            'use_case'         => 'quiz_generator',
            'provider'         => $response->provider,
            'model'            => $response->model,
            'temperature'      => 0.5,
            'input_tokens'     => $response->inputTokens,
            'output_tokens'    => $response->outputTokens,
            'cost_usd'         => $response->costUsd,
            'prompt_hash'      => hash('sha256', $systemPrompt . $userMessage),
            'messages'         => ['system' => $systemPrompt, 'user' => $userMessage],
            'response'         => $response->content,
            'subjectable_type' => Lesson::class,
            'subjectable_id'   => $lesson->id,
            'status'           => 'completed',
        ]);

        return [
            'questions' => $parsed['questions'] ?? [],
            'ai_log_id' => $log->id,
        ];
    }

    private function buildSystemPrompt(int $num, string $difficulty, array $types): string
    {
        $typeList = implode(', ', $types);

        return <<<PROMPT
        Kamu adalah AI yang membantu instructor membuat quiz untuk Indonesian e-learning platform.
        Tugasmu: generate {$num} pertanyaan quiz dengan tingkat kesulitan {$difficulty}.
        
        Tipe pertanyaan yang diperbolehkan: {$typeList}
        
        Aturan:
        1. Pertanyaan dalam Bahasa Indonesia, jelas, dan tidak ambigu.
        2. Untuk multiple_choice: 4 options, hanya 1 jawaban benar, opsi lain plausible (bukan obviously salah).
        3. Setiap pertanyaan harus diuji konten yang TERSEDIA di materi. Jangan bikin pertanyaan yang butuh pengetahuan eksternal.
        4. Berikan explanation singkat (1-2 kalimat) untuk setiap pertanyaan, kenapa jawaban benar.
        5. Output WAJIB dalam JSON valid sesuai schema berikut:
        
        {
          "questions": [
            {
              "type": "multiple_choice",
              "content": "Pertanyaan...",
              "options": [
                {"id": "a", "text": "Opsi A", "is_correct": false},
                {"id": "b", "text": "Opsi B", "is_correct": true},
                {"id": "c", "text": "Opsi C", "is_correct": false},
                {"id": "d", "text": "Opsi D", "is_correct": false}
              ],
              "explanation": "Karena ...",
              "difficulty": "{$difficulty}",
              "points": 1
            }
          ]
        }
        
        Jangan keluarkan apapun selain JSON. Tidak ada preamble, tidak ada code fence, langsung object JSON.
        PROMPT;
    }

    private function buildUserMessage(string $content, Lesson $lesson): string
    {
        return <<<MSG
        Materi: {$lesson->title}
        
        Konten Lesson:
        ---
        {$content}
        ---
        
        Generate quiz berdasarkan konten di atas.
        MSG;
    }

    private function validateOutput(array $output): void
    {
        if (! isset($output['questions']) || ! is_array($output['questions'])) {
            throw new \RuntimeException('AI output tidak valid: questions tidak ditemukan');
        }

        foreach ($output['questions'] as $i => $q) {
            if (empty($q['content']) || empty($q['type'])) {
                throw new \RuntimeException("Question #{$i} tidak lengkap");
            }
            if ($q['type'] === 'multiple_choice') {
                if (! isset($q['options']) || count($q['options']) !== 4) {
                    throw new \RuntimeException("Question #{$i} harus punya 4 options");
                }
                $correctCount = collect($q['options'])->where('is_correct', true)->count();
                if ($correctCount !== 1) {
                    throw new \RuntimeException("Question #{$i} harus punya tepat 1 jawaban benar");
                }
            }
        }
    }
}
```

### Helper: LessonContentExtractor

```php
// app/Services/Learning/LessonContentExtractor.php

final class LessonContentExtractor
{
    public function extract(Lesson $lesson): string
    {
        return match ($lesson->type) {
            'video'    => $this->extractVideoTranscript($lesson),
            'document' => $this->extractDocument($lesson),
            'markdown' => $lesson->content_url ? Storage::get($lesson->content_url) : '',
            default    => '',
        };
    }

    private function extractVideoTranscript(Lesson $lesson): string
    {
        // Ambil transcript dari Cloudflare Stream captions
        $streamId = $lesson->content_meta['stream_id'] ?? null;
        if (! $streamId) return '';

        $vtt = Http::cloudflareStream()
            ->get("/{$streamId}/captions/id.vtt")
            ->body();

        return $this->vttToText($vtt);
    }

    private function extractDocument(Lesson $lesson): string
    {
        $path = $lesson->content_url;
        $ext = pathinfo($path, PATHINFO_EXTENSION);

        return match ($ext) {
            'pdf' => app(PdfExtractor::class)->extract($path),
            'docx' => app(DocxExtractor::class)->extract($path),
            default => '',
        };
    }

    private function vttToText(string $vtt): string
    {
        // Strip timestamps, kembalikan plain text
        $lines = explode("\n", $vtt);
        $text = [];
        foreach ($lines as $line) {
            if (preg_match('/^\d+$/', trim($line))) continue;       // line numbers
            if (str_contains($line, '-->')) continue;               // timestamps
            if (trim($line) === '' || trim($line) === 'WEBVTT') continue;
            $text[] = trim($line);
        }
        return implode(' ', $text);
    }
}
```

## F-099: AI Tutor (RAG dengan pgvector)

### Konsep
Peserta sedang belajar lesson "Negotiation Tactics". Buka chat tutor → tanya "Apa bedanya BATNA dan ZOPA?". AI jawab berdasarkan **konten course** (bukan dari training data umum), dengan citation ke lesson tertentu.

### Setup pgvector

```bash
# Install pgvector
# Di postgres:
CREATE EXTENSION vector;
```

```php
// Migration
Schema::create('content_embeddings', function (Blueprint $table) {
    $table->id();
    $table->morphs('embeddable');                    // Lesson, Document, FAQ
    $table->text('content');                          // chunk text
    $table->unsignedInteger('chunk_index');
    $table->json('metadata')->nullable();             // page, section, etc
    // pakai raw SQL untuk vector type
    DB::statement('ALTER TABLE content_embeddings ADD COLUMN embedding vector(1536)');
    $table->timestamps();
});

DB::statement('CREATE INDEX content_embeddings_embedding_idx ON content_embeddings USING ivfflat (embedding vector_cosine_ops)');
```

### Indexer: Bikin Embedding dari Lesson

```php
// app/Services/AI/RAG/ContentIndexer.php

final class ContentIndexer
{
    public function __construct(
        private readonly AIManager $aiManager,
        private readonly LessonContentExtractor $extractor,
    ) {}

    public function indexLesson(Lesson $lesson): int
    {
        // Delete old embeddings
        ContentEmbedding::where('embeddable_type', Lesson::class)
            ->where('embeddable_id', $lesson->id)
            ->delete();

        $text = $this->extractor->extract($lesson);
        if (empty($text)) return 0;

        // Chunk: ~500 token per chunk dengan 50 overlap
        $chunks = $this->chunkText($text, 500, 50);

        foreach ($chunks as $index => $chunk) {
            $embedding = $this->aiManager->provider('openai')->embed($chunk);

            ContentEmbedding::create([
                'embeddable_type' => Lesson::class,
                'embeddable_id'   => $lesson->id,
                'content'         => $chunk,
                'chunk_index'     => $index,
                'embedding'       => DB::raw("'[" . implode(',', $embedding) . "]'"),
                'metadata'        => ['lesson_title' => $lesson->title],
            ]);
        }

        return count($chunks);
    }

    private function chunkText(string $text, int $chunkSize, int $overlap): array
    {
        // Implementasi sederhana, bisa upgrade ke smarter chunking (sentence-aware)
        $words = explode(' ', $text);
        $chunks = [];
        $i = 0;
        while ($i < count($words)) {
            $chunkWords = array_slice($words, $i, $chunkSize);
            $chunks[] = implode(' ', $chunkWords);
            $i += $chunkSize - $overlap;
        }
        return $chunks;
    }
}
```

Trigger indexing via job saat lesson updated:

```php
// app/Observers/LessonObserver.php

class LessonObserver
{
    public function saved(Lesson $lesson): void
    {
        if ($lesson->wasChanged(['content_url', 'content_meta'])) {
            IndexLessonContentJob::dispatch($lesson)->onQueue('low');
        }
    }
}
```

### Retrieval & Tutor Chat

```php
// app/Services/AI/RAG/Retriever.php

final class Retriever
{
    public function __construct(private readonly AIManager $aiManager) {}

    public function search(string $query, array $courseIds, int $topK = 5): array
    {
        $queryEmbedding = $this->aiManager->provider('openai')->embed($query);
        $vector = '[' . implode(',', $queryEmbedding) . ']';

        $results = DB::select("
            SELECT ce.*, 
                   1 - (ce.embedding <=> ?::vector) AS similarity,
                   l.title AS lesson_title,
                   l.module_id,
                   m.course_id
            FROM content_embeddings ce
            JOIN lessons l ON l.id = ce.embeddable_id AND ce.embeddable_type = ?
            JOIN modules m ON m.id = l.module_id
            WHERE m.course_id IN (" . implode(',', array_fill(0, count($courseIds), '?')) . ")
            ORDER BY ce.embedding <=> ?::vector
            LIMIT ?
        ", [
            $vector,
            Lesson::class,
            ...$courseIds,
            $vector,
            $topK,
        ]);

        return collect($results)->map(fn ($r) => [
            'content'      => $r->content,
            'similarity'   => $r->similarity,
            'lesson_id'    => $r->embeddable_id,
            'lesson_title' => $r->lesson_title,
            'course_id'    => $r->course_id,
        ])->toArray();
    }
}
```

```php
// app/Services/AI/UseCases/TutorAssistant.php

final class TutorAssistant
{
    public function __construct(
        private readonly AIManager $aiManager,
        private readonly Retriever $retriever,
    ) {}

    public function ask(string $question, array $courseIds, ?array $conversationHistory = null): array
    {
        // 1. Retrieve relevant context
        $context = $this->retriever->search($question, $courseIds, topK: 5);

        if (empty($context)) {
            return [
                'answer'    => "Maaf, saya tidak menemukan informasi yang relevan di materi course Anda. Coba ajukan pertanyaan yang lebih spesifik atau tanyakan ke instructor langsung.",
                'citations' => [],
            ];
        }

        // 2. Build prompt dengan context
        $contextText = collect($context)->map(fn ($c, $i) =>
            "[Source {$i}] Lesson: {$c['lesson_title']}\nKonten: {$c['content']}"
        )->implode("\n\n");

        $systemPrompt = <<<PROMPT
        Kamu adalah AI Tutor untuk peserta e-learning. Jawab pertanyaan peserta HANYA berdasarkan konten course yang tersedia.
        
        Aturan ketat:
        1. Jawab dalam Bahasa Indonesia, ringkas, jelas, dan friendly.
        2. JANGAN jawab pakai pengetahuan umum di luar context. Kalau context tidak cukup untuk menjawab, katakan "Saya tidak menemukan jawaban di materi course Anda."
        3. WAJIB cite source dengan format [Source X] di akhir kalimat yang relevan.
        4. Jangan reproduce text persis dari materi. Parafrase.
        5. Kalau peserta tanya hal di luar topik course (misalnya pertanyaan personal), redirect: "Saya hanya bisa bantu tentang materi course."
        
        Context dari materi course:
        {$contextText}
        PROMPT;

        // 3. Build messages dengan history
        $messages = [];
        if ($conversationHistory) {
            foreach ($conversationHistory as $msg) {
                $messages[] = ['role' => $msg['role'], 'content' => $msg['content']];
            }
        }
        $messages[] = ['role' => 'user', 'content' => $question];

        // 4. Call AI
        $response = $this->aiManager->provider()->complete(new AIRequest(
            systemPrompt: $systemPrompt,
            messages: $messages,
            temperature: 0.3,
            maxTokens: 1000,
            useCase: 'tutor_rag',
        ));

        // 5. Format response
        return [
            'answer'    => $response->content,
            'citations' => collect($context)->map(fn ($c) => [
                'lesson_id'    => $c['lesson_id'],
                'lesson_title' => $c['lesson_title'],
                'snippet'      => Str::limit($c['content'], 150),
            ])->toArray(),
        ];
    }
}
```

### Tutor Chat Controller & UI

```php
// app/Http/Controllers/B2C/TutorChatController.php

public function ask(AskTutorRequest $request, Course $course)
{
    abort_unless(
        Enrollment::where('user_id', auth()->id())
            ->where('course_id', $course->id)
            ->exists(),
        403,
    );

    $result = app(TutorAssistant::class)->ask(
        question: $request->question,
        courseIds: [$course->id],
        conversationHistory: $request->history ?? [],
    );

    // Simpan ke chat history
    TutorChatMessage::create([
        'user_id'   => auth()->id(),
        'course_id' => $course->id,
        'role'      => 'user',
        'content'   => $request->question,
    ]);
    TutorChatMessage::create([
        'user_id'   => auth()->id(),
        'course_id' => $course->id,
        'role'      => 'assistant',
        'content'   => $result['answer'],
        'metadata'  => ['citations' => $result['citations']],
    ]);

    return response()->json($result);
}
```

```tsx
// resources/js/components/tutor-chat.tsx

export function TutorChat({ courseId }: { courseId: number }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const send = async () => {
    if (!input.trim() || loading) return;

    const question = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: question }]);
    setLoading(true);

    const res = await fetch(`/b2c/courses/${courseId}/tutor`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': csrf() },
      body: JSON.stringify({ question, history: messages.slice(-10) }),
    });
    const data = await res.json();

    setMessages(prev => [...prev, {
      role: 'assistant',
      content: data.answer,
      citations: data.citations,
    }]);
    setLoading(false);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-auto space-y-3 p-4">
        {messages.map((msg, i) => (
          <MessageBubble key={i} message={msg} />
        ))}
        {loading && <TypingIndicator />}
      </div>
      <div className="border-t p-3 flex gap-2">
        <Input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
          placeholder="Tanya tentang materi..."
        />
        <Button onClick={send} disabled={loading}>Kirim</Button>
      </div>
    </div>
  );
}
```

## F-100: AI Skill Gap Analyzer

```php
// app/Services/AI/UseCases/SkillGapAnalyzer.php

final class SkillGapAnalyzer
{
    public function __construct(
        private readonly AIManager $aiManager,
        private readonly GapAnalyzer $gapAnalyzer,
    ) {}

    public function explainForUser(int $userId): string
    {
        $analysis = $this->gapAnalyzer->analyzeUser($userId);
        $user = User::with('employee.position')->find($userId);

        if (empty($analysis['gaps'])) {
            return "Selamat! Saat ini Anda sudah memenuhi semua target kompetensi untuk posisi {$user->employee?->position?->name}.";
        }

        $gapsList = collect($analysis['gaps'])->map(fn ($g) =>
            "- {$g['competency_name']}: aktual {$g['current_level']}/{$g['target_level']} (gap {$g['gap']})"
        )->implode("\n");

        $prompt = <<<MSG
        Karyawan: {$user->name}
        Posisi: {$user->employee?->position?->name}
        Skill gap:
        {$gapsList}
        
        Tugas: Berikan penjelasan singkat (3-4 kalimat) dalam Bahasa Indonesia tentang:
        1. Prioritas mana yang harus ditingkatkan dulu (kenapa)
        2. Saran umum bagaimana caranya
        3. Estimasi waktu realistis untuk close gap
        
        Tone: supportif, tidak menghakimi.
        MSG;

        $response = $this->aiManager->provider()->complete(new AIRequest(
            systemPrompt: 'Kamu adalah AI HR Advisor yang memberikan analisis skill gap karyawan.',
            messages: [['role' => 'user', 'content' => $prompt]],
            temperature: 0.5,
            maxTokens: 500,
            useCase: 'skill_gap_explanation',
        ));

        return $response->content;
    }
}
```

## F-112: AI Learning Path Generator

```php
// app/Services/AI/UseCases/LearningPathGenerator.php

final class LearningPathGenerator
{
    public function generate(int $userId, int $targetPositionId): array
    {
        // 1. Hitung gap
        $analysis = app(GapAnalyzer::class)->analyzeUser($userId);

        // 2. Ambil course yang relevant
        $candidateCourses = app(TrainingRecommender::class)
            ->recommendForUser($userId, limit: 30);

        // 3. Prompt AI untuk susun path
        $prompt = <<<MSG
        Karyawan ingin naik ke posisi {$position->name}.
        
        Gap kompetensi:
        {$gapsList}
        
        Course yang tersedia:
        {$coursesList}
        
        Tugas: Susun learning path optimal dengan urutan course yang logis (dasar → lanjutan), estimasi durasi total, dan group ke phases (Foundation → Intermediate → Advanced).
        
        Output JSON dengan schema:
        {
          "path_name": "...",
          "estimated_weeks": N,
          "phases": [
            {"name": "Foundation", "courses": [{"course_id": X, "rationale": "..."}]},
            ...
          ]
        }
        MSG;

        // ... call AI, parse, return
    }
}
```

HR/AI propose path, **wajib human review** sebelum di-assign ke karyawan.

## Provider Implementations

### Anthropic Provider (sample)

```php
// app/Services/AI/Providers/AnthropicProvider.php

final class AnthropicProvider implements AIProviderInterface
{
    public function __construct(
        private readonly string $apiKey,
        private readonly string $defaultModel,
    ) {}

    public function name(): string
    {
        return 'anthropic';
    }

    public function complete(AIRequest $request): AIResponse
    {
        $response = Http::withHeaders([
            'x-api-key'         => $this->apiKey,
            'anthropic-version' => '2023-06-01',
            'content-type'      => 'application/json',
        ])
        ->timeout(60)
        ->post('https://api.anthropic.com/v1/messages', [
            'model'       => $request->model ?? $this->defaultModel,
            'max_tokens'  => $request->maxTokens,
            'temperature' => $request->temperature,
            'system'      => $request->systemPrompt,
            'messages'    => $request->messages,
        ]);

        if ($response->failed()) {
            throw new \RuntimeException("Anthropic API error: {$response->status()}");
        }

        $data = $response->json();
        $content = $data['content'][0]['text'] ?? '';

        return new AIResponse(
            content: $content,
            provider: 'anthropic',
            model: $data['model'],
            inputTokens: $data['usage']['input_tokens'],
            outputTokens: $data['usage']['output_tokens'],
            costUsd: $this->calculateCost($data['model'], $data['usage']),
            raw: $data,
        );
    }

    public function embed(string $text): array
    {
        // Anthropic doesn't provide embeddings, use Voyage or OpenAI
        throw new \LogicException('Use OpenAI/Voyage for embeddings');
    }

    private function calculateCost(string $model, array $usage): float
    {
        $pricing = [
            'claude-sonnet-4-5' => ['input' => 3.00, 'output' => 15.00],   // per 1M
            'claude-haiku-4-5'  => ['input' => 0.80, 'output' => 4.00],
        ];

        $rates = $pricing[$model] ?? ['input' => 3.00, 'output' => 15.00];

        return ($usage['input_tokens'] * $rates['input'] + $usage['output_tokens'] * $rates['output']) / 1_000_000;
    }
}
```

## Cost Control

```php
// Middleware untuk rate limit per tenant per hari
class AIUsageLimit
{
    public function handle(Request $request, Closure $next): mixed
    {
        $tenant = app(Tenant::class);
        if (! $tenant) return $next($request);

        $monthlySpend = AILog::where('tenant_id', $tenant->id)
            ->whereBetween('created_at', [now()->startOfMonth(), now()->endOfMonth()])
            ->sum('cost_usd');

        $limit = $tenant->settings['ai_monthly_budget_usd'] ?? 50;

        if ($monthlySpend >= $limit) {
            abort(429, 'AI usage limit untuk bulan ini sudah tercapai. Hubungi admin untuk upgrade.');
        }

        return $next($request);
    }
}
```

## Guardrails Summary

| Risk | Mitigation |
|------|------------|
| Hallucination | RAG dengan source citation, output formal wajib human review |
| Prompt injection | Sanitize user input, jangan langsung concat user content ke system prompt |
| Cost runaway | Per-tenant monthly budget + monitoring |
| Quality varies | Log + sample manual review periodik |
| PII leak | Jangan kirim PII karyawan ke AI provider, redact terlebih dulu |
| Compliance | Untuk B2B enterprise, pakai zero-retention API endpoint (Anthropic punya) |
