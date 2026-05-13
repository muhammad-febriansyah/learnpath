# 13 — UI/UX Conventions

> Konvensi visual & interaksi LearnPath. Konsisten dengan project MBG dan photobooth Febrian. **Wajib diikuti** semua page Inertia agar pengalaman seragam lintas modul.

---

## 1. Prinsip Dasar

1. **Separate Inertia page per CRUD** — bukan modal. List → `/resource`, create → `/resource/create`, edit → `/resource/{id}/edit`, show → `/resource/{id}`. Modal hanya untuk konfirmasi destructive action atau form micro (max 3 field).
2. **Toast pakai Sonner**, bukan alert/banner inline untuk feedback transient (success/error setelah submit).
3. **shadcn/ui only** — jangan campur dengan MUI, Ant, Chakra, dll.
4. **Tailwind utility-first** — jangan bikin CSS file kustom kecuali untuk print stylesheet (certificate, invoice).
5. **Form validation server-driven** — Inertia error bag adalah source of truth. Client-side validation hanya untuk UX (required field hint, format hint).
6. **Loading state eksplisit** — pakai `processing` dari `useForm`, atau `loading` state untuk async non-form.
7. **Empty state selalu ada** — list kosong wajib punya empty state yang actionable (CTA ke create).

---

## 2. Typography — Poppins

### Setup di `resources/css/app.css`

```css
@import "tailwindcss";

@theme {
  --font-sans: "Poppins", ui-sans-serif, system-ui, sans-serif;
  --font-display: "Poppins", ui-sans-serif, system-ui, sans-serif;
}

@layer base {
  html {
    font-family: var(--font-sans);
    -webkit-font-smoothing: antialiased;
  }
}
```

### Load di `resources/views/app.blade.php`

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link
  href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap"
  rel="stylesheet"
>
```

### Type Scale

| Token | Class | Pakai untuk |
|---|---|---|
| `text-2xl font-semibold` | Page title | Heading utama page (`/courses` → "Courses") |
| `text-xl font-semibold` | Section title | Section dalam page (Card header) |
| `text-base font-medium` | Subtitle / Card title | Card heading kecil |
| `text-sm` | Body default | Konten utama, table cell, form label |
| `text-xs text-muted-foreground` | Caption | Helper text, timestamp, breadcrumb |

**Hindari** `text-3xl` atau lebih besar untuk content area. Itu hanya untuk landing page marketing.

---

## 3. Color Tokens (shadcn CSS variables)

Stick dengan default shadcn — jangan override warna `primary`, `destructive`, dll. Kalau butuh aksen brand, pakai class custom:

```css
@layer utilities {
  .text-brand { color: oklch(0.55 0.18 250); }
  .bg-brand   { background-color: oklch(0.55 0.18 250); }
}
```

Status badge — selalu pakai `Badge` dari shadcn dengan variant berikut:

| Status | Variant | Note |
|---|---|---|
| Pending / Draft | `secondary` | Abu-abu netral |
| Active / Published / Paid | `default` | Primary color |
| Rejected / Failed / Expired | `destructive` | Merah |
| Warning / Needs Review | `outline` + class `border-amber-500 text-amber-700` | Custom |

---

## 4. Layout Pattern

### 4.1 App Shell

```
resources/js/layouts/
├── app-layout.tsx              # Wrapper untuk authenticated user
├── auth-layout.tsx             # Login/register
├── public-layout.tsx           # Public marketplace B2C
├── tenant-admin-layout.tsx     # B2B admin tenant
├── super-admin-layout.tsx      # Super Admin
└── instructor-layout.tsx       # Instructor portal
```

Setiap layout pakai pattern:

```tsx
// resources/js/layouts/app-layout.tsx
import { type PropsWithChildren } from "react";
import { Sidebar } from "@/components/sidebar";
import { Topbar } from "@/components/topbar";
import { Toaster } from "@/components/ui/sonner";

export default function AppLayout({ children }: PropsWithChildren) {
  return (
    <div className="flex min-h-screen bg-muted/30">
      <Sidebar />
      <div className="flex flex-1 flex-col">
        <Topbar />
        <main className="flex-1 p-6">{children}</main>
      </div>
      <Toaster richColors position="top-right" />
    </div>
  );
}
```

### 4.2 Page Container Pattern

Setiap page Inertia mengikuti pola ini:

```tsx
// resources/js/pages/courses/index.tsx
import AppLayout from "@/layouts/app-layout";
import { Head } from "@inertiajs/react";
import { PageHeader } from "@/components/page-header";

type Props = {
  courses: { data: Course[]; meta: PaginationMeta };
  filters: { search?: string; status?: string };
};

export default function CoursesIndex({ courses, filters }: Props) {
  return (
    <>
      <Head title="Courses" />
      <PageHeader
        title="Courses"
        description="Kelola katalog kursus tenant Anda."
        action={<CreateCourseButton />}
      />
      <div className="mt-6">
        <CoursesDataTable data={courses.data} meta={courses.meta} filters={filters} />
      </div>
    </>
  );
}

CoursesIndex.layout = (page: React.ReactNode) => <AppLayout>{page}</AppLayout>;
```

### 4.3 PageHeader Component

```tsx
// resources/js/components/page-header.tsx
import { type ReactNode } from "react";

type Props = {
  title: string;
  description?: string;
  action?: ReactNode;
  breadcrumb?: ReactNode;
};

export function PageHeader({ title, description, action, breadcrumb }: Props) {
  return (
    <div className="flex flex-col gap-1 border-b pb-4">
      {breadcrumb && <div className="mb-2">{breadcrumb}</div>}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          {description && (
            <p className="text-sm text-muted-foreground">{description}</p>
          )}
        </div>
        {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
      </div>
    </div>
  );
}
```

---

## 5. DataTable Pattern (shadcn + TanStack Table)

DataTable adalah komponen **paling sering dipakai**. Buat reusable factory.

### 5.1 Base Component

```tsx
// resources/js/components/data-table/data-table.tsx
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Props<TData> = {
  columns: ColumnDef<TData>[];
  data: TData[];
  emptyMessage?: string;
};

export function DataTable<TData>({
  columns,
  data,
  emptyMessage = "Belum ada data.",
}: Props<TData>) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="rounded-lg border bg-card">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((hg) => (
            <TableRow key={hg.id}>
              {hg.headers.map((h) => (
                <TableHead key={h.id}>
                  {h.isPlaceholder
                    ? null
                    : flexRender(h.column.columnDef.header, h.getContext())}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className="h-32 text-center text-sm text-muted-foreground"
              >
                {emptyMessage}
              </TableCell>
            </TableRow>
          ) : (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
```

### 5.2 DataTable Toolbar (Search + Filter)

```tsx
// resources/js/components/data-table/data-table-toolbar.tsx
import { router } from "@inertiajs/react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { useDebouncedEffect } from "@/hooks/use-debounced-effect";

type Props = {
  routeName: string;
  initialSearch?: string;
  initialFilters?: Record<string, string | undefined>;
  children?: React.ReactNode;
};

export function DataTableToolbar({
  routeName,
  initialSearch = "",
  initialFilters = {},
  children,
}: Props) {
  const [search, setSearch] = useState(initialSearch);

  useDebouncedEffect(
    () => {
      router.get(
        route(routeName),
        { ...initialFilters, search: search || undefined },
        { preserveState: true, replace: true, only: ["data", "meta", "filters"] }
      );
    },
    [search],
    400
  );

  return (
    <div className="mb-4 flex items-center gap-2">
      <div className="relative flex-1 max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <Input
          placeholder="Cari..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>
      {children}
    </div>
  );
}
```

### 5.3 Pagination

Selalu pakai pagination server-side dari Laravel. Buat component `DataTablePagination`:

```tsx
// resources/js/components/data-table/data-table-pagination.tsx
import { Link } from "@inertiajs/react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Meta = {
  current_page: number;
  last_page: number;
  total: number;
  from: number | null;
  to: number | null;
  links: { url: string | null; label: string; active: boolean }[];
};

export function DataTablePagination({ meta }: { meta: Meta }) {
  return (
    <div className="mt-4 flex items-center justify-between">
      <p className="text-xs text-muted-foreground">
        Menampilkan {meta.from ?? 0}–{meta.to ?? 0} dari {meta.total} entri
      </p>
      <div className="flex items-center gap-1">
        {meta.links.map((link, i) => {
          if (!link.url) {
            return (
              <Button key={i} variant="ghost" size="sm" disabled>
                <span dangerouslySetInnerHTML={{ __html: link.label }} />
              </Button>
            );
          }
          return (
            <Button
              key={i}
              asChild
              variant={link.active ? "default" : "ghost"}
              size="sm"
            >
              <Link
                href={link.url}
                preserveState
                preserveScroll
                only={["data", "meta", "filters"]}
              >
                <span dangerouslySetInnerHTML={{ __html: link.label }} />
              </Link>
            </Button>
          );
        })}
      </div>
    </div>
  );
}
```

### 5.4 Contoh penggunaan lengkap

```tsx
// resources/js/pages/courses/_components/courses-data-table.tsx
import { type ColumnDef } from "@tanstack/react-table";
import { Link } from "@inertiajs/react";
import { DataTable } from "@/components/data-table/data-table";
import { DataTableToolbar } from "@/components/data-table/data-table-toolbar";
import { DataTablePagination } from "@/components/data-table/data-table-pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, Pencil } from "lucide-react";

type Course = {
  id: number;
  title: string;
  category: { name: string };
  status: "draft" | "published" | "archived";
  enrollments_count: number;
  created_at: string;
};

const columns: ColumnDef<Course>[] = [
  {
    accessorKey: "title",
    header: "Judul",
    cell: ({ row }) => (
      <Link
        href={route("courses.show", row.original.id)}
        className="font-medium hover:underline"
      >
        {row.original.title}
      </Link>
    ),
  },
  {
    accessorKey: "category.name",
    header: "Kategori",
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">
        {row.original.category.name}
      </span>
    ),
  },
  {
    accessorKey: "enrollments_count",
    header: "Peserta",
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.original.status;
      const variant =
        status === "published" ? "default" : status === "draft" ? "secondary" : "outline";
      const label =
        status === "published" ? "Publish" : status === "draft" ? "Draft" : "Arsip";
      return <Badge variant={variant}>{label}</Badge>;
    },
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => (
      <div className="flex justify-end gap-1">
        <Button asChild size="icon" variant="ghost">
          <Link href={route("courses.show", row.original.id)}>
            <Eye className="size-4" />
          </Link>
        </Button>
        <Button asChild size="icon" variant="ghost">
          <Link href={route("courses.edit", row.original.id)}>
            <Pencil className="size-4" />
          </Link>
        </Button>
      </div>
    ),
  },
];

export function CoursesDataTable({ data, meta, filters }) {
  return (
    <>
      <DataTableToolbar
        routeName="courses.index"
        initialSearch={filters.search}
        initialFilters={filters}
      />
      <DataTable columns={columns} data={data} emptyMessage="Belum ada kursus." />
      <DataTablePagination meta={meta} />
    </>
  );
}
```

---

## 6. Form Pattern

### 6.1 Struktur folder

Form selalu terpisah jadi component `<resource>-form.tsx`, di-reuse oleh create & edit page.

```
resources/js/pages/courses/
├── index.tsx
├── create.tsx
├── edit.tsx
├── show.tsx
└── _components/
    ├── course-form.tsx
    └── courses-data-table.tsx
```

### 6.2 Form Component

```tsx
// resources/js/pages/courses/_components/course-form.tsx
import { useForm } from "@inertiajs/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

type Props = {
  course?: Course;
  categories: { id: number; name: string }[];
};

type FormData = {
  title: string;
  category_id: string;
  description: string;
  price: number;
};

export function CourseForm({ course, categories }: Props) {
  const isEdit = !!course;

  const { data, setData, post, put, processing, errors } = useForm<FormData>({
    title: course?.title ?? "",
    category_id: course?.category_id?.toString() ?? "",
    description: course?.description ?? "",
    price: course?.price ?? 0,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const options = {
      onSuccess: () => toast.success(isEdit ? "Kursus diperbarui." : "Kursus dibuat."),
      onError: () => toast.error("Periksa kembali isian Anda."),
    };
    if (isEdit) {
      put(route("courses.update", course!.id), options);
    } else {
      post(route("courses.store"), options);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-2">
        <Label htmlFor="title">
          Judul <span className="text-destructive">*</span>
        </Label>
        <Input
          id="title"
          value={data.title}
          onChange={(e) => setData("title", e.target.value)}
          aria-invalid={!!errors.title}
        />
        {errors.title && (
          <p className="text-xs text-destructive">{errors.title}</p>
        )}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="category_id">
          Kategori <span className="text-destructive">*</span>
        </Label>
        <Select
          value={data.category_id}
          onValueChange={(v) => setData("category_id", v)}
        >
          <SelectTrigger id="category_id" aria-invalid={!!errors.category_id}>
            <SelectValue placeholder="Pilih kategori" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((c) => (
              <SelectItem key={c.id} value={c.id.toString()}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.category_id && (
          <p className="text-xs text-destructive">{errors.category_id}</p>
        )}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="description">Deskripsi</Label>
        <Textarea
          id="description"
          rows={5}
          value={data.description}
          onChange={(e) => setData("description", e.target.value)}
        />
        {errors.description && (
          <p className="text-xs text-destructive">{errors.description}</p>
        )}
      </div>

      <div className="grid gap-2 max-w-xs">
        <Label htmlFor="price">Harga (Rp)</Label>
        <Input
          id="price"
          type="number"
          min={0}
          value={data.price}
          onChange={(e) => setData("price", parseInt(e.target.value) || 0)}
        />
        {errors.price && (
          <p className="text-xs text-destructive">{errors.price}</p>
        )}
      </div>

      <div className="flex justify-end gap-2 border-t pt-4">
        <Button type="button" variant="outline" onClick={() => history.back()}>
          Batal
        </Button>
        <Button type="submit" disabled={processing}>
          {processing ? "Menyimpan..." : isEdit ? "Perbarui" : "Simpan"}
        </Button>
      </div>
    </form>
  );
}
```

### 6.3 Validation Message (Indonesia)

Form Request `app/Http/Requests/StoreCourseRequest.php`:

```php
public function messages(): array
{
    return [
        'title.required'        => 'Judul wajib diisi.',
        'title.max'             => 'Judul maksimal :max karakter.',
        'category_id.required'  => 'Kategori wajib dipilih.',
        'category_id.exists'    => 'Kategori tidak valid.',
        'price.integer'         => 'Harga harus berupa angka.',
        'price.min'             => 'Harga tidak boleh negatif.',
    ];
}

public function attributes(): array
{
    return [
        'title'       => 'judul',
        'category_id' => 'kategori',
        'price'       => 'harga',
    ];
}
```

---

## 7. Toast Pattern (Sonner)

### 7.1 Setup di root layout

```tsx
import { Toaster } from "@/components/ui/sonner";

<Toaster richColors position="top-right" closeButton />
```

### 7.2 Aturan pakai

| Action | Toast type | Pesan |
|---|---|---|
| Create sukses | `toast.success` | "[Resource] berhasil dibuat." |
| Update sukses | `toast.success` | "[Resource] berhasil diperbarui." |
| Delete sukses | `toast.success` | "[Resource] berhasil dihapus." |
| Validation error | `toast.error` | "Periksa kembali isian Anda." |
| Server error 500 | `toast.error` | "Terjadi kesalahan. Coba lagi." |
| Info (non-action) | `toast.info` | Pesan informatif |
| Warning | `toast.warning` | Pesan peringatan |

### 7.3 Auto-toast dari flash session

Listener Inertia + flash session:

```tsx
// resources/js/hooks/use-flash-toast.ts
import { usePage } from "@inertiajs/react";
import { useEffect } from "react";
import { toast } from "sonner";

type Flash = {
  success?: string;
  error?: string;
  info?: string;
  warning?: string;
};

export function useFlashToast() {
  const { flash } = usePage<{ flash: Flash }>().props;

  useEffect(() => {
    if (flash.success) toast.success(flash.success);
    if (flash.error) toast.error(flash.error);
    if (flash.info) toast.info(flash.info);
    if (flash.warning) toast.warning(flash.warning);
  }, [flash]);
}
```

Panggil sekali di layout root. Backend tinggal:

```php
return redirect()->route('courses.index')
    ->with('success', 'Kursus berhasil dibuat.');
```

`HandleInertiaRequests` middleware share flash:

```php
public function share(Request $request): array
{
    return [
        ...parent::share($request),
        'flash' => fn () => [
            'success' => $request->session()->get('success'),
            'error'   => $request->session()->get('error'),
            'info'    => $request->session()->get('info'),
            'warning' => $request->session()->get('warning'),
        ],
    ];
}
```

---

## 8. Confirmation Dialog (Destructive Action)

Pakai shadcn `AlertDialog` untuk delete/cancel/destructive action. **Bukan** `confirm()` browser default.

```tsx
// resources/js/components/confirm-dialog.tsx
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { type ReactNode } from "react";

type Props = {
  trigger: ReactNode;
  title: string;
  description: string;
  confirmLabel?: string;
  variant?: "default" | "destructive";
  onConfirm: () => void;
};

export function ConfirmDialog({
  trigger, title, description, confirmLabel = "Lanjutkan", variant = "default", onConfirm,
}: Props) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Batal</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className={variant === "destructive" ? "bg-destructive text-destructive-foreground hover:bg-destructive/90" : ""}
          >
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
```

Usage:

```tsx
<ConfirmDialog
  trigger={<Button variant="destructive">Hapus</Button>}
  title="Hapus kursus?"
  description={`Kursus "${course.title}" akan dihapus permanen.`}
  confirmLabel="Hapus"
  variant="destructive"
  onConfirm={() =>
    router.delete(route("courses.destroy", course.id), {
      onSuccess: () => toast.success("Kursus dihapus."),
    })
  }
/>
```

---

## 9. Empty State

Setiap list/page kosong wajib punya empty state:

```tsx
// resources/js/components/empty-state.tsx
import { type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "@inertiajs/react";

type Props = {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
};

export function EmptyState({ icon: Icon, title, description, actionLabel, actionHref }: Props) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center">
      <Icon className="size-12 text-muted-foreground/50" />
      <h3 className="mt-4 text-base font-semibold">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>
      {actionLabel && actionHref && (
        <Button asChild className="mt-6">
          <Link href={actionHref}>{actionLabel}</Link>
        </Button>
      )}
    </div>
  );
}
```

Usage:

```tsx
<EmptyState
  icon={GraduationCap}
  title="Belum ada kursus"
  description="Mulai dengan membuat kursus pertama Anda."
  actionLabel="Buat Kursus"
  actionHref={route("courses.create")}
/>
```

---

## 10. Date & Currency Formatting

### 10.1 Backend (Resource layer)

Format final ke string Indonesia di `Resource`, bukan di frontend.

```php
public function toArray(Request $request): array
{
    return [
        'created_at'        => $this->created_at->translatedFormat('d M Y'),
        'created_at_full'   => $this->created_at->translatedFormat('d F Y, H:i'),
        'price'             => $this->price,
        'price_formatted'   => 'Rp ' . number_format($this->price, 0, ',', '.'),
    ];
}
```

Pastikan locale `id` di-set di `config/app.php`:

```php
'locale' => 'id',
'fallback_locale' => 'en',
```

### 10.2 Frontend helper (kalau perlu re-format di client)

```ts
// resources/js/lib/format.ts
export const formatCurrency = (n: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(n);

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
```

---

## 11. Loading State

### 11.1 Form submit

Pakai `processing` dari `useForm`:

```tsx
<Button disabled={processing}>
  {processing ? "Menyimpan..." : "Simpan"}
</Button>
```

### 11.2 Async non-form (search, fetch dropdown)

```tsx
const [loading, setLoading] = useState(false);

<Button disabled={loading} onClick={handleClick}>
  {loading && <Loader2 className="size-4 animate-spin mr-2" />}
  {loading ? "Memproses..." : "Generate"}
</Button>
```

### 11.3 Skeleton untuk list

Saat navigasi antar page Inertia dengan `preserveScroll`:

```tsx
import { Skeleton } from "@/components/ui/skeleton";

{isLoading ? (
  <div className="space-y-2">
    {Array.from({ length: 5 }).map((_, i) => (
      <Skeleton key={i} className="h-12 w-full" />
    ))}
  </div>
) : (
  <DataTable data={data} columns={columns} />
)}
```

---

## 12. Sidebar Navigation Pattern

Per-role sidebar. Struktur:

```tsx
// resources/js/components/sidebar.tsx
type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: string | number;
  children?: NavItem[];
};

const navByRole: Record<string, NavItem[]> = {
  super_admin: [...],
  tenant_admin: [...],
  instructor: [...],
  learner: [...],
  ojt_supervisor: [...],
  hr_corporate: [...],
};
```

Lihat `03-architecture.md` § RBAC untuk detail role.

---

## 13. Responsive Breakpoints

| Breakpoint | Behavior |
|---|---|
| `< 768px` (mobile) | Sidebar collapse to drawer (Sheet), DataTable scrollable horizontal |
| `768–1024px` (tablet) | Sidebar mini (icon only) by default |
| `> 1024px` (desktop) | Sidebar full expanded |

Mobile-first untuk B2C public marketplace. Admin dashboard (B2B & Super Admin) **desktop-first** — tidak perlu responsif mobile penuh (cukup tablet+).

---

## 14. Accessibility Minimum

- Semua input punya `<Label>` dengan `htmlFor`
- Button destructive punya `aria-label` kalau hanya icon
- Modal/dialog autofocus first input
- `aria-invalid` di-set saat ada error validation
- Color contrast minimal WCAG AA (default shadcn sudah pass)
- Keyboard navigation: Tab order natural, Esc close modal, Enter submit form

---

## 15. Print Stylesheet (Certificate, Invoice)

Certificate dan invoice butuh print-friendly. Buat layout terpisah:

```tsx
// resources/js/pages/certificates/print.tsx
export default function CertificatePrint({ certificate }) {
  return (
    <div className="print-only">
      <link rel="stylesheet" href="/css/print.css" />
      {/* ... */}
    </div>
  );
}
```

`public/css/print.css`:

```css
@page {
  size: A4 landscape;
  margin: 0;
}

@media print {
  body { margin: 0; }
  .no-print { display: none !important; }
  .print-only { display: block !important; }
}
```

Atau pakai backend rendering ke PDF via Browsershot (lihat `06-payment-pakasir.md` § invoice).

---

## 16. Checklist Page Baru

Setiap kali bikin page baru, pastikan:

- [ ] Pakai `AppLayout` (atau layout sesuai segmen)
- [ ] Punya `<Head title="..." />`
- [ ] Punya `<PageHeader>` dengan title + description
- [ ] Empty state jika list kosong
- [ ] Pakai `DataTable` untuk list (bukan tabel HTML manual)
- [ ] Form pakai `useForm` Inertia, bukan fetch manual
- [ ] Validation message Indonesia
- [ ] Toast feedback via Sonner (success/error)
- [ ] Destructive action pakai `ConfirmDialog`
- [ ] Currency format `Rp xxx.xxx` (titik thousand separator)
- [ ] Date format `dd Mon yyyy` (e.g., `13 Mei 2026`)
- [ ] Loading state eksplisit saat submit
- [ ] Tidak ada `console.log` tersisa
- [ ] Tidak ada hardcoded string yang seharusnya di-i18n (kalau multi-bahasa diaktifkan)

---

## Next

Lanjut ke `14-roadmap-phases.md` untuk breakdown fase pengembangan MVP → Scale.
