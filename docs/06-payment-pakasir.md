# 06 — Payment Integration: Pakasir

> Pakasir adalah **layanan link pembayaran**, bukan payment gateway langsung. Mendukung QRIS + 9 Virtual Account. Aktivasi instan (tidak perlu nunggu approval 14 hari seperti PG langsung).

## Karakteristik Pakasir

### Pros
- **Aktivasi instan** — bisa terima pembayaran hari pertama
- **Integrasi sederhana** — cuma satu halaman docs
- **No subscription fee** — hanya potongan per transaksi
- Support QRIS (GoPay, OVO, ShopeePay, Dana, dll) + 9 VA bank
- Sandbox mode + simulasi webhook

### Cons / Constraint
- **Settlement H+1 jam 12.00 WIB** — bukan instant payout
- **Tidak ada split payment** — semua dana masuk ke akun merchant LearnPath, revenue share dihitung manual
- **Tidak ada recurring billing native** — subscription harus di-handle di sisi aplikasi
- **Tidak ada refund API** — refund manual via dashboard Pakasir
- **Webhook tanpa signature** — wajib re-verify via API

## Setup

### Environment Variables

```env
PAKASIR_BASE_URL=https://app.pakasir.com
PAKASIR_PROJECT=learnpath-prod
PAKASIR_API_KEY=your-api-key-here
PAKASIR_SANDBOX=false
PAKASIR_WEBHOOK_SECRET=internal-shared-secret-for-extra-verification
```

### config/services.php

```php
'pakasir' => [
    'base_url'        => env('PAKASIR_BASE_URL', 'https://app.pakasir.com'),
    'project'         => env('PAKASIR_PROJECT'),
    'api_key'         => env('PAKASIR_API_KEY'),
    'sandbox'         => (bool) env('PAKASIR_SANDBOX', false),
    'webhook_secret'  => env('PAKASIR_WEBHOOK_SECRET'),
    'allowed_ips'     => array_filter(explode(',', (string) env('PAKASIR_ALLOWED_IPS', ''))),
],
```

## API Endpoints Pakasir (Reference)

| Operation | Method | URL |
|-----------|--------|-----|
| Buat transaksi | POST | `/api/transactioncreate/{method}` |
| Cek status | GET | `/api/transactiondetail?project=&amount=&order_id=&api_key=` |
| Cancel transaksi | POST | `/api/transactioncancel` |
| Simulasi pembayaran (sandbox) | POST | `/api/paymentsimulation` |
| Payment URL (redirect mode) | GET | `/pay/{slug}/{amount}?order_id={id}` |

### Payment Methods

- `qris`
- `bni_va`
- `bri_va`
- `cimb_niaga_va`
- `permata_va`
- `maybank_va`
- `sampoerna_va`
- `bnc_va`
- `artha_graha_va`
- `atm_bersama_va`

### Webhook Payload (POST ke webhook URL kita)

```json
{
  "amount": 22000,
  "order_id": "240910HDE7C9",
  "project": "depodomain",
  "status": "completed",
  "payment_method": "qris",
  "completed_at": "2024-09-10T08:07:02.819+07:00"
}
```

## Struktur Folder

```
app/Services/Payment/
├── Contracts/
│   └── PaymentGatewayInterface.php
├── DTOs/
│   ├── CreatePaymentData.php
│   └── PaymentResult.php
├── Enums/
│   ├── PaymentGateway.php
│   ├── PaymentMethod.php
│   └── PaymentStatus.php
├── Gateways/
│   └── PakasirGateway.php
├── Exceptions/
│   └── PaymentException.php
└── PaymentManager.php

app/Http/Controllers/Webhooks/
└── PakasirWebhookController.php

app/Http/Requests/Webhooks/
└── PakasirWebhookRequest.php

app/Jobs/
├── ProcessPaidOrderJob.php
└── CancelExpiredOrderJob.php
```

## Code: Contract

```php
<?php

namespace App\Services\Payment\Contracts;

use App\Services\Payment\DTOs\CreatePaymentData;
use App\Services\Payment\DTOs\PaymentResult;

interface PaymentGatewayInterface
{
    public function name(): string;

    public function getPaymentUrl(string $orderId, int $amount, ?string $redirectUrl = null): string;

    public function createPayment(CreatePaymentData $data): PaymentResult;

    public function checkStatus(string $orderId, int $amount): PaymentResult;

    public function cancel(string $orderId, int $amount): bool;
}
```

## Code: Enums

```php
<?php
// app/Services/Payment/Enums/PaymentGateway.php

namespace App\Services\Payment\Enums;

enum PaymentGateway: string
{
    case PAKASIR    = 'pakasir';
    case MIDTRANS   = 'midtrans';
    case MANUAL_B2B = 'manual_b2b';

    public function label(): string
    {
        return match ($this) {
            self::PAKASIR    => 'Pakasir',
            self::MIDTRANS   => 'Midtrans',
            self::MANUAL_B2B => 'Manual (B2B Invoice)',
        };
    }
}
```

```php
<?php
// app/Services/Payment/Enums/PaymentMethod.php

namespace App\Services\Payment\Enums;

enum PaymentMethod: string
{
    case QRIS           = 'qris';
    case BNI_VA         = 'bni_va';
    case BRI_VA         = 'bri_va';
    case CIMB_NIAGA_VA  = 'cimb_niaga_va';
    case PERMATA_VA     = 'permata_va';
    case MAYBANK_VA     = 'maybank_va';
    case SAMPOERNA_VA   = 'sampoerna_va';
    case BNC_VA         = 'bnc_va';
    case ARTHA_GRAHA_VA = 'artha_graha_va';
    case ATM_BERSAMA_VA = 'atm_bersama_va';

    public function label(): string
    {
        return match ($this) {
            self::QRIS           => 'QRIS',
            self::BNI_VA         => 'BNI Virtual Account',
            self::BRI_VA         => 'BRI Virtual Account',
            self::CIMB_NIAGA_VA  => 'CIMB Niaga Virtual Account',
            self::PERMATA_VA     => 'Permata Virtual Account',
            self::MAYBANK_VA     => 'Maybank Virtual Account',
            self::SAMPOERNA_VA   => 'Sampoerna Virtual Account',
            self::BNC_VA         => 'BNC Virtual Account',
            self::ARTHA_GRAHA_VA => 'Artha Graha Virtual Account',
            self::ATM_BERSAMA_VA => 'ATM Bersama Virtual Account',
        };
    }

    public function icon(): string
    {
        return match ($this) {
            self::QRIS => 'qr-code',
            default    => 'building-bank',
        };
    }
}
```

```php
<?php
// app/Services/Payment/Enums/PaymentStatus.php

namespace App\Services\Payment\Enums;

enum PaymentStatus: string
{
    case PENDING    = 'pending';
    case COMPLETED  = 'completed';
    case EXPIRED    = 'expired';
    case CANCELLED  = 'cancelled';
    case FAILED     = 'failed';

    public function label(): string
    {
        return match ($this) {
            self::PENDING   => 'Menunggu Pembayaran',
            self::COMPLETED => 'Berhasil',
            self::EXPIRED   => 'Kedaluwarsa',
            self::CANCELLED => 'Dibatalkan',
            self::FAILED    => 'Gagal',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::PENDING   => 'amber',
            self::COMPLETED => 'green',
            self::EXPIRED   => 'gray',
            self::CANCELLED => 'gray',
            self::FAILED    => 'red',
        };
    }
}
```

## Code: DTOs

```php
<?php
// app/Services/Payment/DTOs/CreatePaymentData.php

namespace App\Services\Payment\DTOs;

use App\Services\Payment\Enums\PaymentMethod;

final readonly class CreatePaymentData
{
    public function __construct(
        public string $orderId,
        public int $amount,
        public PaymentMethod $method,
        public ?string $redirectUrl = null,
    ) {}
}
```

```php
<?php
// app/Services/Payment/DTOs/PaymentResult.php

namespace App\Services\Payment\DTOs;

use App\Services\Payment\Enums\PaymentMethod;
use App\Services\Payment\Enums\PaymentStatus;
use Carbon\CarbonImmutable;

final readonly class PaymentResult
{
    public function __construct(
        public string $orderId,
        public int $amount,
        public int $fee,
        public int $totalPayment,
        public PaymentMethod $method,
        public PaymentStatus $status,
        public ?string $paymentNumber = null,
        public ?CarbonImmutable $expiredAt = null,
        public ?CarbonImmutable $completedAt = null,
        public array $raw = [],
    ) {}
}
```

## Code: PakasirGateway

```php
<?php
// app/Services/Payment/Gateways/PakasirGateway.php

namespace App\Services\Payment\Gateways;

use App\Services\Payment\Contracts\PaymentGatewayInterface;
use App\Services\Payment\DTOs\CreatePaymentData;
use App\Services\Payment\DTOs\PaymentResult;
use App\Services\Payment\Enums\PaymentMethod;
use App\Services\Payment\Enums\PaymentStatus;
use App\Services\Payment\Exceptions\PaymentException;
use Carbon\CarbonImmutable;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

final class PakasirGateway implements PaymentGatewayInterface
{
    public function __construct(
        private readonly string $baseUrl,
        private readonly string $project,
        private readonly string $apiKey,
    ) {}

    public function name(): string
    {
        return 'pakasir';
    }

    public function getPaymentUrl(string $orderId, int $amount, ?string $redirectUrl = null): string
    {
        $url = sprintf('%s/pay/%s/%d?order_id=%s', $this->baseUrl, $this->project, $amount, $orderId);

        if ($redirectUrl) {
            $url .= '&redirect=' . urlencode($redirectUrl);
        }

        return $url;
    }

    public function createPayment(CreatePaymentData $data): PaymentResult
    {
        $endpoint = "{$this->baseUrl}/api/transactioncreate/{$data->method->value}";

        $response = Http::asJson()
            ->acceptJson()
            ->timeout(15)
            ->retry(2, 1000)
            ->post($endpoint, [
                'project'  => $this->project,
                'order_id' => $data->orderId,
                'amount'   => $data->amount,
                'api_key'  => $this->apiKey,
            ]);

        $this->ensureOk($response, 'transactioncreate');

        $payment = $response->json('payment') ?? [];

        return new PaymentResult(
            orderId:       $payment['order_id'] ?? $data->orderId,
            amount:        (int) ($payment['amount'] ?? $data->amount),
            fee:           (int) ($payment['fee'] ?? 0),
            totalPayment:  (int) ($payment['total_payment'] ?? $data->amount),
            method:        PaymentMethod::from($payment['payment_method'] ?? $data->method->value),
            status:        PaymentStatus::PENDING,
            paymentNumber: $payment['payment_number'] ?? null,
            expiredAt:     isset($payment['expired_at'])
                ? CarbonImmutable::parse($payment['expired_at'])
                : null,
            raw: $payment,
        );
    }

    public function checkStatus(string $orderId, int $amount): PaymentResult
    {
        $response = Http::acceptJson()
            ->timeout(15)
            ->retry(2, 1000)
            ->get("{$this->baseUrl}/api/transactiondetail", [
                'project'  => $this->project,
                'amount'   => $amount,
                'order_id' => $orderId,
                'api_key'  => $this->apiKey,
            ]);

        $this->ensureOk($response, 'transactiondetail');

        $tx = $response->json('transaction') ?? [];

        return new PaymentResult(
            orderId:      $tx['order_id'] ?? $orderId,
            amount:       (int) ($tx['amount'] ?? $amount),
            fee:          0,
            totalPayment: (int) ($tx['amount'] ?? $amount),
            method:       PaymentMethod::tryFrom($tx['payment_method'] ?? '') ?? PaymentMethod::QRIS,
            status:       PaymentStatus::tryFrom($tx['status'] ?? '') ?? PaymentStatus::PENDING,
            completedAt:  isset($tx['completed_at'])
                ? CarbonImmutable::parse($tx['completed_at'])
                : null,
            raw: $tx,
        );
    }

    public function cancel(string $orderId, int $amount): bool
    {
        $response = Http::asJson()
            ->acceptJson()
            ->timeout(15)
            ->post("{$this->baseUrl}/api/transactioncancel", [
                'project'  => $this->project,
                'order_id' => $orderId,
                'amount'   => $amount,
                'api_key'  => $this->apiKey,
            ]);

        return $response->successful();
    }

    public function simulatePayment(string $orderId, int $amount): bool
    {
        // Sandbox only
        $response = Http::asJson()->acceptJson()->post(
            "{$this->baseUrl}/api/paymentsimulation",
            [
                'project'  => $this->project,
                'order_id' => $orderId,
                'amount'   => $amount,
                'api_key'  => $this->apiKey,
            ]
        );

        return $response->successful();
    }

    private function ensureOk(Response $response, string $endpoint): void
    {
        if ($response->failed()) {
            Log::error('Pakasir API error', [
                'endpoint' => $endpoint,
                'status'   => $response->status(),
                'body'     => $response->body(),
            ]);

            throw new PaymentException(
                "Pakasir {$endpoint} gagal: HTTP {$response->status()}"
            );
        }
    }
}
```

## Code: PaymentManager

```php
<?php
// app/Services/Payment/PaymentManager.php

namespace App\Services\Payment;

use App\Services\Payment\Contracts\PaymentGatewayInterface;
use App\Services\Payment\Enums\PaymentGateway;
use App\Services\Payment\Gateways\PakasirGateway;
use InvalidArgumentException;

final class PaymentManager
{
    /** @var array<string, PaymentGatewayInterface> */
    private array $resolved = [];

    public function gateway(PaymentGateway|string $name): PaymentGatewayInterface
    {
        $key = $name instanceof PaymentGateway ? $name->value : $name;

        return $this->resolved[$key] ??= $this->resolve($key);
    }

    public function default(): PaymentGatewayInterface
    {
        return $this->gateway(PaymentGateway::PAKASIR);
    }

    private function resolve(string $key): PaymentGatewayInterface
    {
        return match ($key) {
            PaymentGateway::PAKASIR->value => new PakasirGateway(
                baseUrl: (string) config('services.pakasir.base_url'),
                project: (string) config('services.pakasir.project'),
                apiKey:  (string) config('services.pakasir.api_key'),
            ),

            default => throw new InvalidArgumentException("Gateway {$key} belum di-support."),
        };
    }
}
```

## Code: Service Provider

```php
<?php
// app/Providers/PaymentServiceProvider.php

namespace App\Providers;

use App\Services\Payment\PaymentManager;
use Illuminate\Support\ServiceProvider;

final class PaymentServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(PaymentManager::class);
    }
}
```

Register di `bootstrap/providers.php`:

```php
return [
    App\Providers\AppServiceProvider::class,
    App\Providers\PaymentServiceProvider::class,
];
```

## Code: Webhook Controller

```php
<?php
// app/Http/Controllers/Webhooks/PakasirWebhookController.php

namespace App\Http\Controllers\Webhooks;

use App\Http\Controllers\Controller;
use App\Http\Requests\Webhooks\PakasirWebhookRequest;
use App\Jobs\ProcessPaidOrderJob;
use App\Models\Payment;
use App\Models\WebhookEvent;
use App\Services\Payment\Enums\PaymentStatus;
use App\Services\Payment\PaymentManager;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

final class PakasirWebhookController extends Controller
{
    public function __invoke(PakasirWebhookRequest $request, PaymentManager $paymentManager)
    {
        $idempotencyKey = $request->idempotencyKey();

        DB::transaction(function () use ($request, $paymentManager, $idempotencyKey) {
            // 1. Catat webhook event (idempotency guard)
            $event = WebhookEvent::firstOrCreate(
                [
                    'provider'        => 'pakasir',
                    'idempotency_key' => $idempotencyKey,
                ],
                [
                    'event_type'  => 'payment_completed',
                    'payload'     => $request->all(),
                    'headers'     => $request->headers->all(),
                    'source_ip'   => $request->ip(),
                    'received_at' => now(),
                ]
            );

            // 2. Skip kalau sudah diproses
            if ($event->processed_at !== null) {
                Log::info('Pakasir webhook ignored (duplicate)', ['idempotency_key' => $idempotencyKey]);
                return;
            }

            // 3. Re-verify ke Pakasir (jangan trust webhook body mentah)
            $verified = $paymentManager
                ->gateway('pakasir')
                ->checkStatus($request->string('order_id'), $request->integer('amount'));

            if ($verified->status !== PaymentStatus::COMPLETED) {
                $event->update([
                    'processed_at'   => now(),
                    'result'         => 'error',
                    'error_message'  => "Status mismatch: webhook=completed, verified={$verified->status->value}",
                ]);
                return;
            }

            // 4. Cari payment record di DB
            $payment = Payment::where('order_id', $request->string('order_id'))
                ->lockForUpdate()
                ->first();

            if (! $payment) {
                $event->update([
                    'processed_at'  => now(),
                    'result'        => 'error',
                    'error_message' => 'Payment record not found',
                ]);
                return;
            }

            if ($payment->amount !== $request->integer('amount')) {
                $event->update([
                    'processed_at'  => now(),
                    'result'        => 'error',
                    'error_message' => 'Amount mismatch',
                ]);
                return;
            }

            // 5. Update payment dan dispatch job processing
            $payment->update([
                'status'         => PaymentStatus::COMPLETED->value,
                'payment_method' => $verified->method->value,
                'completed_at'   => $verified->completedAt ?? now(),
                'raw_response'   => $verified->raw,
            ]);

            ProcessPaidOrderJob::dispatch($payment->order_id)->onQueue('critical');

            $event->update([
                'processed_at' => now(),
                'result'       => 'success',
            ]);
        });

        return response()->json(['status' => 'ok']);
    }
}
```

## Code: Webhook Request (validation + IP check)

```php
<?php
// app/Http/Requests/Webhooks/PakasirWebhookRequest.php

namespace App\Http\Requests\Webhooks;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class PakasirWebhookRequest extends FormRequest
{
    public function authorize(): bool
    {
        $allowedIps = config('services.pakasir.allowed_ips', []);

        if (empty($allowedIps)) {
            return true; // Skip IP check kalau belum dikonfigurasi
        }

        return in_array($this->ip(), $allowedIps, true);
    }

    public function rules(): array
    {
        return [
            'amount'         => ['required', 'integer', 'min:1'],
            'order_id'       => ['required', 'string'],
            'project'        => ['required', 'string', Rule::in([config('services.pakasir.project')])],
            'status'         => ['required', 'string', Rule::in(['completed'])],
            'payment_method' => ['required', 'string'],
            'completed_at'   => ['required', 'string'],
        ];
    }

    public function idempotencyKey(): string
    {
        return hash('sha256', $this->string('order_id') . '|' . $this->integer('amount') . '|' . $this->string('completed_at'));
    }
}
```

## Code: ProcessPaidOrderJob

```php
<?php
// app/Jobs/ProcessPaidOrderJob.php

namespace App\Jobs;

use App\Events\OrderPaid;
use App\Models\Order;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\DB;

final class ProcessPaidOrderJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;
    public int $backoff = 30;

    public function __construct(public readonly string $orderId) {}

    public function handle(): void
    {
        DB::transaction(function () {
            $order = Order::where('order_number', $this->orderId)
                ->with('items.purchasable', 'user', 'payments')
                ->lockForUpdate()
                ->firstOrFail();

            // Idempotent — kalau sudah paid, skip
            if ($order->status === 'paid') {
                return;
            }

            $order->update([
                'status'  => 'paid',
                'paid_at' => now(),
            ]);

            // Fire event — listener akan handle:
            //  - Enroll course/learning_path/subscription
            //  - Calculate revenue share (kalau ada instructor)
            //  - Send notification
            //  - Update analytics
            event(new OrderPaid($order));
        });
    }
}
```

## Code: CancelExpiredOrderJob (Scheduler)

```php
<?php
// app/Jobs/CancelExpiredOrderJob.php

namespace App\Jobs;

use App\Models\Order;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\DB;

final class CancelExpiredOrderJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public function handle(): void
    {
        Order::query()
            ->where('status', 'pending')
            ->where('expires_at', '<', now())
            ->chunkById(100, function ($orders) {
                foreach ($orders as $order) {
                    DB::transaction(function () use ($order) {
                        $order->update(['status' => 'expired']);
                        $order->payments()->update(['status' => 'expired']);
                    });
                }
            });
    }
}
```

Register di `routes/console.php`:

```php
use Illuminate\Support\Facades\Schedule;

Schedule::job(new CancelExpiredOrderJob)->everyFiveMinutes();
```

## Routes

```php
// routes/web.php — webhook public (no auth, no CSRF)

use App\Http\Controllers\Webhooks\PakasirWebhookController;

Route::post('webhooks/pakasir', PakasirWebhookController::class)
    ->name('webhooks.pakasir')
    ->withoutMiddleware(\Illuminate\Foundation\Http\Middleware\VerifyCsrfToken::class);
```

Atau lebih rapi pakai `routes/webhooks.php` lalu register di `bootstrap/app.php`:

```php
// bootstrap/app.php
->withRouting(
    web: __DIR__ . '/../routes/web.php',
    api: __DIR__ . '/../routes/api.php',
    commands: __DIR__ . '/../routes/console.php',
    health: '/up',
    then: function () {
        Route::middleware('api')
            ->prefix('webhooks')
            ->name('webhooks.')
            ->group(__DIR__ . '/../routes/webhooks.php');
    },
)
```

## CSRF Exception

```php
// bootstrap/app.php
->withMiddleware(function (Middleware $middleware) {
    $middleware->validateCsrfTokens(except: [
        'webhooks/*',
    ]);
})
```

## Order Number Generator

Format wajib unik dan informatif:

```php
// app/Support/OrderNumberGenerator.php

namespace App\Support;

use Illuminate\Support\Str;

final class OrderNumberGenerator
{
    public static function generate(?int $tenantId = null): string
    {
        $prefix = $tenantId ? "LP-T{$tenantId}" : 'LP-PUB';
        $date   = now()->format('Ymd');
        $rand   = strtoupper(Str::random(6));

        return "{$prefix}-{$date}-{$rand}";
    }
}
```

Contoh: `LP-T15-20260514-A7F3K2` atau `LP-PUB-20260514-X9M1Q5`

## Testing dengan Sandbox

1. Set `PAKASIR_SANDBOX=true` di `.env`
2. Buat order test
3. Trigger simulasi:

```bash
php artisan tinker
```
```php
app(\App\Services\Payment\PaymentManager::class)
    ->gateway('pakasir')
    ->simulatePayment('LP-PUB-20260514-X9M1Q5', 99000);
```

Webhook akan otomatis dipanggil ke endpoint kita.

## Frontend Flow

### Checkout Page (B2C)

```tsx
// resources/js/pages/b2c/checkout/index.tsx
import { useForm } from '@inertiajs/react';
import { PaymentMethodPicker } from '@/components/payment/payment-method-picker';

export default function CheckoutIndex({ course, paymentMethods }: Props) {
  const { data, setData, post, processing } = useForm({
    course_id: course.id,
    voucher_code: '',
    payment_method: 'qris',
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    post('/b2c/checkout');
  };

  return (
    <form onSubmit={submit}>
      {/* Course summary */}
      {/* Voucher input */}
      <PaymentMethodPicker
        methods={paymentMethods}
        value={data.payment_method}
        onChange={(m) => setData('payment_method', m)}
      />
      <Button type="submit" disabled={processing}>
        Bayar Sekarang
      </Button>
    </form>
  );
}
```

### Checkout Controller

```php
// app/Http/Controllers/B2C/CheckoutController.php

public function store(
    StoreCheckoutRequest $request,
    PaymentManager $paymentManager,
): RedirectResponse {
    $order = DB::transaction(function () use ($request) {
        $course = Course::findOrFail($request->course_id);

        // Hitung discount kalau ada voucher
        $voucher = $request->voucher_code
            ? Voucher::where('code', $request->voucher_code)->valid()->first()
            : null;

        $subtotal = $course->discount_price ?? $course->price;
        $discount = $voucher?->calculateDiscount($subtotal) ?? 0;
        $total    = $subtotal - $discount;

        $order = Order::create([
            'tenant_id'    => null,
            'user_id'      => auth()->id(),
            'order_number' => OrderNumberGenerator::generate(),
            'type'         => 'course',
            'subtotal'     => $subtotal,
            'discount'     => $discount,
            'voucher_id'   => $voucher?->id,
            'total'        => $total,
            'status'       => 'pending',
            'expires_at'   => now()->addHours(24),
        ]);

        $order->items()->create([
            'purchasable_type' => Course::class,
            'purchasable_id'   => $course->id,
            'name'             => $course->title,
            'quantity'         => 1,
            'unit_price'       => $total,
            'subtotal'         => $total,
        ]);

        return $order;
    });

    // Buat payment via Pakasir
    $gateway = $paymentManager->gateway('pakasir');
    $result = $gateway->createPayment(new CreatePaymentData(
        orderId: $order->order_number,
        amount: $order->total,
        method: PaymentMethod::from($request->payment_method),
    ));

    $order->payments()->create([
        'gateway'        => 'pakasir',
        'payment_method' => $result->method->value,
        'payment_number' => $result->paymentNumber,
        'payment_url'    => $gateway->getPaymentUrl(
            $order->order_number,
            $order->total,
            route('b2c.my-learning.index')
        ),
        'amount'         => $result->amount,
        'fee'            => $result->fee,
        'total_payment'  => $result->totalPayment,
        'status'         => 'pending',
        'expired_at'     => $result->expiredAt,
        'raw_response'   => $result->raw,
    ]);

    return redirect()->route('b2c.checkout.show', $order);
}
```

### Checkout Show Page (display QR / VA number)

```tsx
// resources/js/pages/b2c/checkout/show.tsx

import { QRCodeSVG } from 'qrcode.react';

export default function CheckoutShow({ order, payment }: Props) {
  return (
    <div>
      <h1>Selesaikan Pembayaran</h1>

      {payment.payment_method === 'qris' ? (
        <QRCodeSVG value={payment.payment_number} size={256} />
      ) : (
        <div>
          <p>Transfer ke Virtual Account berikut:</p>
          <code className="text-2xl font-mono">{payment.payment_number}</code>
        </div>
      )}

      <p>Total: {formatCurrency(payment.total_payment)}</p>
      <p>Kedaluwarsa: {formatDateTime(payment.expired_at)}</p>

      {/* Auto-refresh status via polling atau Inertia visit */}
      <PaymentStatusPoller orderId={order.id} />
    </div>
  );
}
```

## Implikasi Pakasir untuk Fitur Backlog

| Fitur | Status dengan Pakasir | Catatan |
|---|---|---|
| F-012 Checkout Course | ✅ Native | Pakai endpoint createPayment |
| F-013 Voucher & Promo | ✅ Native | Discount dihitung sebelum kirim amount ke Pakasir |
| F-014 B2C Subscription | ⚠️ Custom | Cron buat invoice baru tiap periode, user bayar ulang |
| F-047 B2B Billing & Invoice | ⚠️ Manual jalur terpisah | Kontrak besar pakai transfer manual + invoice email |
| F-069 Revenue Share | ⚠️ Hitung di app | Tidak ada split otomatis di Pakasir |
| F-070 Payout Management | ⚠️ Manual approve | Admin transfer dari saldo Pakasir ke instructor |
| F-084 Refund | ⚠️ Manual | Tidak ada API refund, lewat dashboard Pakasir |
| F-081 Transaction Management | ✅ Pakai checkStatus untuk reconciliation | |

## Reconciliation (Penting)

Karena webhook bisa miss kadang-kadang, jalankan reconciliation:

```php
// app/Console/Commands/ReconcilePendingPayments.php

class ReconcilePendingPayments extends Command
{
    protected $signature = 'payments:reconcile';

    public function handle(PaymentManager $manager): int
    {
        Payment::query()
            ->where('status', 'pending')
            ->where('gateway', 'pakasir')
            ->where('created_at', '>', now()->subDays(7))
            ->chunkById(100, function ($payments) use ($manager) {
                foreach ($payments as $payment) {
                    $result = $manager->gateway('pakasir')
                        ->checkStatus($payment->order->order_number, $payment->amount);

                    if ($result->status === PaymentStatus::COMPLETED) {
                        // Trigger ProcessPaidOrderJob seperti webhook
                        ProcessPaidOrderJob::dispatch($payment->order->order_number);
                    }
                }
            });

        return self::SUCCESS;
    }
}
```

Schedule tiap 30 menit:
```php
Schedule::command('payments:reconcile')->everyThirtyMinutes();
```
