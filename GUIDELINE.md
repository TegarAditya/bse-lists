# Guideline Implementasi: Aplikasi Datatable Buku

### Stack: SvelteKit (static adapter) + Svelte 5 + TanStack Table + Fuse.js + TailwindCSS v4

Dokumen ini adalah **instruksi wajib** untuk AI coding agent. Setiap aturan bertanda **[WAJIB]** tidak boleh dilanggar. Aturan bertanda **[REKOMENDASI]** boleh disesuaikan bila ada alasan teknis kuat, tapi harus didokumentasikan di komentar kode.

---

## 0. Prinsip Umum

1. **[WAJIB]** Gunakan Svelte 5 runes (`$state`, `$derived`, `$effect`, `$props`) — jangan gunakan syntax Svelte 4 (`export let`, `$:`, stores reaktif lama) kecuali untuk global store lintas komponen yang memang butuh `writable`/`derived` dari `svelte/store`.
2. **[WAJIB]** `adapter-static` — pastikan tidak ada kode yang bergantung pada server runtime (no `+page.server.ts` untuk data fetching, no server-only API routes). Semua fetch data dilakukan di client (`onMount` / `$effect`) atau di `+page.ts` dengan `export const prerender = false` jika data dinamis.
3. **[WAJIB]** Karena `totalSize` hanya 691 baris, strategi data adalah **fetch-once, process-client-side**: ambil seluruh dataset sekali (dengan indikator loading), simpan di state, lalu search/filter/sort/paginate dilakukan 100% di client. **Jangan** re-fetch ke API setiap kali user mengetik/filter/sort/ganti halaman.
4. **[WAJIB]** Tidak ada `alert()`, `confirm()`, atau console.log yang tertinggal di kode final.
5. **[WAJIB]** Semua teks UI berbahasa Indonesia (karena data & audiens berbahasa Indonesia), kecuali istilah teknis yang lazim (misal "Search", "Filter" boleh diterjemahkan: "Cari", "Filter").

---

## 1. Tipe Data (WAJIB didefinisikan lebih dulu)

Buat `src/lib/types/book.ts`:

```ts
export interface Book {
  id: string;
  het_id: string | null;
  title: string;
  slug: string;
  image: string;
  attachment: string;
  description: string;
  published_year: string; // format "YYYY-MM-DD"
  class: string;          // kelas: "6", "7", dst — treat as string/category
  level: string;          // "SD/MI", "SMP/MTs", dst
  writer: string;
  reviewer: string;
  translator: string;
  adapter: string;
  designer: string;
  cover_designer: string;
  ilustrator: string;
  editor: string;
  aligner: string | null;
  publisher: string;
  contributor: string | null;
  language: string;
  context: string;
  subject: string;        // "pjok", dst — kategori mapel
  format: string;
  isbn: string;
  curriculum: string;     // "2023", dst
  collation: string;
  type: string;           // "pdf", dst
  edition: string;
  unit: string;
  status: string;         // "publish", dst
  category: string;       // "buku_sekolah_penggerak", dst
  book_type: string;      // "buku_siswa", dst
  version: string | null;
  price_zone_1: string;
  price_zone_2: string;
  price_zone_3: string;
  price_zone_4: string;
  price_zone_5A: string;
  price_zone_5B: string;
  created_at: string;
  updated_at: string | null;
  deleted_at: string | null;
}

export interface ApiResponse {
  status: string;
  results: Book[];
  totalSize: string;
}
```

**[WAJIB]** Jangan gunakan `any`. Field yang tidak dipakai di UI tetap harus ada di tipe (untuk type-safety saat mapping API).

---

## 2. Struktur Folder

```
src/
  lib/
    types/book.ts
    api/books.ts            // fungsi fetchBooks()
    stores/books.svelte.ts  // state global (runes) untuk raw data + loading + error
    table/
      columns.ts             // definisi kolom TanStack Table
      fuse-config.ts          // konfigurasi Fuse.js
    components/
      DataTable.svelte
      TableToolbar.svelte     // search bar + tombol reset filter
      ColumnFilter.svelte     // 1 komponen reusable untuk filter per kolom
      TablePagination.svelte
      TableSkeleton.svelte
      EmptyState.svelte
      ErrorState.svelte
      BookImageCell.svelte
  routes/
    +page.svelte
    +page.ts                  // opsional, hanya untuk trigger prefetch
```

**[WAJIB]** Pisahkan logic (fetching, fuzzy search, filtering) dari komponen presentasi. Komponen `.svelte` hanya boleh berisi wiring + markup, bukan business logic mentah.

---

## 3. Fetching Data

`src/lib/api/books.ts`:

- **[WAJIB]** Satu fungsi `async function fetchBooks(): Promise<Book[]>` yang memanggil API, memvalidasi `status === "success"`, dan mengembalikan `results`.
- **[WAJIB]** Lempar error custom (`class ApiError extends Error`) jika `status !== "success"` atau fetch gagal (network error, non-200).
- **[WAJIB]** Tidak ada re-fetch otomatis berulang (no polling) kecuali user menekan tombol "Muat ulang".

State global (`src/lib/stores/books.svelte.ts`) menggunakan class dengan runes:

```ts
class BooksStore {
  data = $state<Book[]>([]);
  loading = $state(true);
  error = $state<string | null>(null);

  async load() {
    this.loading = true;
    this.error = null;
    try {
      this.data = await fetchBooks();
    } catch (e) {
      this.error = e instanceof Error ? e.message : "Gagal memuat data";
    } finally {
      this.loading = false;
    }
  }
}
export const booksStore = new BooksStore();
```

---

## 4. TanStack Table — Aturan Implementasi

1. **[WAJIB]** Gunakan `createSvelteTable` dari `@tanstack/svelte-table`, dengan `data` sebagai `$derived` dari hasil pipeline: `raw data → column filter → fuzzy search → (sort & pagination diserahkan ke TanStack table state)`.
2. **[WAJIB]** Gunakan mode **client-side** untuk semua fitur: `getCoreRowModel`, `getSortedRowModel`, `getPaginationRowModel`. Filtering kolom kategori (dropdown) dan search **tidak** memakai `getFilteredRowModel` bawaan TanStack — lakukan filtering manual di layer sebelum data masuk ke table (agar fuzzy search via Fuse.js bisa terintegrasi mulus), lalu inject hasilnya sebagai `data`.
3. **[WAJIB]** State table (`sorting`, `pagination`, `columnVisibility`) disimpan via `$state` dan dioper ke `options.state`, dengan `onSortingChange`/`onPaginationChange` mengupdate state tersebut (pola controlled state, wajib untuk Svelte 5 + TanStack).
4. **[REKOMENDASI]** Definisikan kolom sebagai `ColumnDef<Book>[]` di file terpisah (`columns.ts`), bukan inline di komponen, agar mudah diaudit.

### Kolom yang direkomendasikan ditampilkan (default visible)

| Kolom                         | Sortable | Filterable       | Catatan                            |
| ----------------------------- | -------- | ---------------- | ---------------------------------- |
| Cover (image)                 | ❌       | ❌               | Thumbnail kecil, lazy-load         |
| Judul (title)                 | ✔        | ✔ (search)       | Wajib truncate + tooltip full text |
| Jenjang (level)               | ✔        | ✔ (select)       | SD/MI, SMP/MTs, dst                |
| Kelas (class)                 | ✔        | ✔ (select)       |                                    |
| Mapel (subject)               | ✔        | ✔ (select)       |                                    |
| Kurikulum (curriculum)        | ✔        | ✔ (select)       |                                    |
| Penerbit (publisher)          | ✔        | ✔ (select)       |                                    |
| Tahun Terbit (published_year) | ✔        | ✔ (select/range) |                                    |
| Status                        | ✔        | ✔ (select)       | Badge berwarna                     |
| Aksi                          | ❌       | ❌               | Tombol "Lihat PDF" → `attachment`  |

**[WAJIB]** Kolom lain (writer, reviewer, isbn, dll.) boleh disembunyikan default tapi harus tersedia lewat toggle "Kolom" (column visibility menu), **jangan** dihapus dari `columns.ts`.

---

## 5. Search (Fuse.js) — Global Fuzzy Search

`src/lib/table/fuse-config.ts`:

```ts
export const fuseOptions: IFuseOptions<Book> = {
  keys: [
    { name: "title", weight: 0.5 },
    { name: "writer", weight: 0.2 },
    { name: "isbn", weight: 0.15 },
    { name: "publisher", weight: 0.15 },
  ],
  threshold: 0.35,       // toleransi typo sedang
  ignoreLocation: true,
  minMatchCharLength: 2,
};
```

Aturan:

1. **[WAJIB]** Input search **wajib** di-debounce **300ms** sebelum menjalankan Fuse search (gunakan util `debounce` sendiri, bukan library tambahan).
2. **[WAJIB]** Saat `searchTerm` kosong, tampilkan seluruh dataset (hasil dari filter kolom) tanpa melewati Fuse (Fuse hanya dijalankan jika query ≥ 2 karakter).
3. **[WAJIB]** Instance `Fuse` dibuat ulang (`new Fuse(filteredByColumn, fuseOptions)`) hanya ketika data hasil filter kolom berubah — **bukan** setiap keystroke — untuk menghindari re-index berlebihan. Gunakan `$derived` untuk ini.
4. **[WAJIB]** Search box memiliki: placeholder `"Cari judul, penulis, ISBN, atau penerbit..."`, ikon search, tombol clear (×) yang muncul saat ada teks.
5. **[WAJIB]** Reset ke halaman 1 setiap kali `searchTerm` berubah (hasil search berubah).

---

## 6. Filter per Kolom

1. **[WAJIB]** Filter kategori (level, class, subject, curriculum, publisher, status) berbentuk **dropdown multi-select** atau **native `<select>`** dengan opsi yang **di-generate otomatis** dari nilai unik yang ada di dataset (bukan hardcode), plus opsi "Semua".
2. **[WAJIB]** Semua filter aktif digabung dengan logika **AND** (irisan), dan di dalam satu filter multi-select nilai digabung dengan **OR**.
3. **[WAJIB]** Tampilkan **active filter chips/badges** di atas tabel (contoh: `Jenjang: SD/MI ×`) yang bisa dihapus satu per satu, plus tombol global **"Reset semua filter"** yang muncul hanya jika ada filter aktif.
4. **[WAJIB]** Filter kolom dan search bekerja bersamaan (bukan mutually exclusive): pipeline = `raw → filter kolom → fuzzy search (jika ada query) → sort → paginate`.
5. **[REKOMENDASI]** Untuk `published_year`, gunakan filter range (dari–sampai) alih-alih daftar tahun jika variasi tahun banyak.

---

## 7. Sorting

1. **[WAJIB]** Klik pada header kolom sortable mengubah urutan: `none → ascending → descending → none` (siklus 3 state), dengan ikon panah yang jelas menunjukkan state saat ini (▲ / ▼ / netral abu-abu).
2. **[WAJIB]** Hanya **single-column sort** aktif (bukan multi-sort) untuk menjaga UX tetap sederhana, kecuali user menekan `Shift+Klik` untuk menambah kolom sort sekunder (opsional, **[REKOMENDASI]**).
3. **[WAJIB]** Header kolom sortable harus punya `cursor-pointer`, hover state, dan `aria-sort` attribute yang sesuai (`ascending`/`descending`/`none`) untuk aksesibilitas.
4. **[WAJIB]** Kolom non-sortable (Cover, Aksi) tidak boleh menampilkan ikon sort maupun cursor pointer.

---

## 8. Pagination

1. **[WAJIB]** Kontrol pagination minimal berisi: tombol First/Prev/Next/Last, indikator "Halaman X dari Y", info "Menampilkan A–B dari N data", dan selector jumlah baris per halaman (`10 / 25 / 50 / 100`).
2. **[WAJIB]** Default page size = **25**.
3. **[WAJIB]** Tombol navigasi yang tidak relevan (Prev di halaman 1, Next di halaman terakhir) harus **disabled**, bukan disembunyikan.
4. **[WAJIB]** Perubahan page size **wajib** mereset ke halaman 1.
5. **[REKOMENDASI]** Sinkronkan `page` dan `pageSize` ke query string URL (`?page=2&size=25`) agar state bisa di-share/refresh tanpa hilang. Gunakan `goto()` dengan `replaceState: true, noScroll: true` agar tidak menambah history spam saat navigasi cepat.

---

## 9. UI/UX — Aturan Rigid

### Layout & Visual

1. **[WAJIB]** Struktur halaman: `Header/Title → Toolbar (search + column visibility + reset) → Active filter chips (jika ada) → Table → Pagination`.
2. **[WAJIB]** Table header **sticky** saat scroll vertikal (khususnya untuk halaman dengan page size besar).
3. **[WAJIB]** Baris tabel punya **hover state** (`hover:bg-*`) dan **zebra striping opsional** untuk keterbacaan.
4. **[WAJIB]** Kolom "Judul" menggunakan `truncate` + `title` attribute (native tooltip) untuk teks yang panjang, jangan biarkan tabel melebar tak terkendali.
5. **[WAJIB]** Gunakan `overflow-x-auto` pada container tabel untuk mobile/tablet — jangan biarkan layout global ikut horizontal-scroll.
6. **[WAJIB]** Badge status (`status`, `book_type`) memakai warna konsisten dan kontras cukup (WCAG AA) — misal `publish` = hijau, lainnya = abu-abu.

### Interaksi

7. **[WAJIB]** Semua elemen interaktif (input, select, button, header sortable) punya **focus-visible ring** yang jelas.
8. **[WAJIB]** Loading state: tampilkan **skeleton rows** (bukan spinner polos di tengah layar) saat fetch awal, agar layout tidak "jump" saat data datang.
9. **[WAJIB]** Saat proses search/filter berjalan di client (meski instan), tetap beri transisi halus (misal `transition-opacity`) agar tidak terasa "flicker".
10. **[WAJIB]** Empty state (0 hasil setelah filter/search) wajib punya ilustrasi/ikon sederhana, teks jelas ("Tidak ada buku yang cocok dengan pencarian/filter Anda"), dan tombol "Reset filter".
11. **[WAJIB]** Error state (fetch gagal) wajib punya pesan jelas + tombol "Coba lagi" yang memanggil ulang `booksStore.load()`.

### Responsif

12. **[WAJIB]** Breakpoint minimal: mobile (<640px), tablet (640–1024px), desktop (>1024px).
13. **[WAJIB]** Di mobile, toolbar (search, filter, column toggle) disusun vertikal/stack, bukan dipaksa satu baris.
14. **[REKOMENDASI]** Di mobile, pertimbangkan menyembunyikan kolom sekunder secara default (hanya tampilkan Judul, Jenjang, Aksi) dan sisanya via "lihat detail" per baris.

### Aksesibilitas

15. **[WAJIB]** Semua ikon-only button (clear search, sort indicator, reset filter chip) punya `aria-label`.
16. **[WAJIB]** Tabel menggunakan elemen semantik `<table>`, `<thead>`, `<tbody>`, `<th scope="col">` — jangan pakai `<div>` grid berpura-pura jadi tabel.
17. **[WAJIB]** Kontras warna teks terhadap background minimal rasio 4.5:1 (WCAG AA).

---

## 10. Styling (TailwindCSS v4)

1. **[WAJIB]** Gunakan pendekatan CSS-first Tailwind v4 (`@import "tailwindcss";` + `@theme` di file CSS) — **jangan** pakai `tailwind.config.js` versi v3 lama.
2. **[WAJIB]** Definisikan design token dasar di `@theme` (warna primary, radius, font) agar konsisten, bukan warna Tailwind default acak di setiap komponen.
3. **[WAJIB]** Spacing & radius konsisten: gunakan skala Tailwind standar (`rounded-lg`, `gap-4`, dst), hindari nilai arbitrary (`p-[13px]`) kecuali benar-benar perlu.
4. **[REKOMENDASI]** Mode gelap (`dark:`) opsional, tapi jika diimplementasikan harus konsisten di semua komponen, bukan sebagian.

---

## 11. Performa

1. **[WAJIB]** Gunakan `$derived` (bukan `$effect` + manual assignment) untuk semua data turunan (filtered, searched, paginated) agar reaktivitas efisien dan tidak ada infinite loop.
2. **[WAJIB]** Gambar cover (`image`) memakai `loading="lazy"` dan ukuran tetap (`aspect-ratio`) untuk mencegah layout shift.
3. **[REKOMENDASI]** Karena data hanya 691 baris, **tidak perlu** virtualisasi row (`@tanstack/svelte-virtual`) — cukup pagination biasa. Jangan over-engineer.

---

## 12. Checklist Penerimaan (Definition of Done)

Sebelum dianggap selesai, agent **wajib** memverifikasi semua poin ini:

- [ ] Data ter-fetch sekali saat mount, dengan skeleton loading yang benar
- [ ] Error fetch menampilkan error state + tombol retry yang berfungsi
- [ ] Search fuzzy bekerja untuk typo ringan (mis. "pendidkan" tetap menemukan "pendidikan"), dengan debounce 300ms
- [ ] Filter per kolom kategori bekerja, opsi ter-generate dari data asli, chip aktif bisa dihapus individual
- [ ] Kombinasi search + filter + sort + pagination bekerja bersamaan tanpa bug
- [ ] Sorting header punya indikator visual dan `aria-sort` benar
- [ ] Pagination: page size selector berfungsi, reset ke halaman 1 saat search/filter/page-size berubah
- [ ] Empty state & reset filter berfungsi saat hasil 0
- [ ] Responsif di 3 breakpoint (mobile/tablet/desktop) tanpa horizontal scroll pada layout global
- [ ] Semua interaktif elemen accessible via keyboard (Tab, Enter, Space) dan punya focus ring
- [ ] Tidak ada `console.log`/`any`/kode debug tersisa
- [ ] Build `adapter-static` sukses tanpa warning terkait server-only API

---

## 13. Anti-Pattern (Dilarang)

- ❌ Re-fetch API setiap keystroke search atau setiap ganti halaman/filter.
- ❌ Menjalankan `new Fuse()` di dalam loop render atau setiap keystroke tanpa debounce.
- ❌ Multi-sort default aktif tanpa indikasi visual jelas.
- ❌ Filter kolom hardcode (misal daftar level di-hardcode `["SD/MI","SMP/MTs"]`) alih-alih di-generate dari data.
- ❌ Menyembunyikan tombol pagination yang disabled (harus tetap terlihat, hanya dinonaktifkan).
- ❌ Menulis logic filtering/sorting langsung di dalam `.svelte` file tanpa pemisahan ke module terpisah.
