import type { Book } from '../types/book';

export interface DateInfo {
	date: Date;
	dateString: string; // Format YYYY-MM-DD
	isCurrentMonth: boolean;
	isToday: boolean;
}

/**
 * Mengelompokkan daftar buku berdasarkan tanggal dari field `created_at`.
 * Ekstraksi tanggal dilakukan secara literal (naive) dengan memotong string `YYYY-MM-DD`,
 * sehingga tidak terpengaruh oleh local timezone browser.
 */
export function groupByDate(books: Book[]): Map<string, Book[]> {
	const map = new Map<string, Book[]>();

	for (const book of books) {
		if (!book.created_at) continue;

		// Extract "YYYY-MM-DD" natively from "YYYY-MM-DD HH:mm:ss" without parsing Date objects.
		const dateString = book.created_at.split(' ')[0];
		
		// Validasi format string sangat dasar "YYYY-MM-DD"
		if (!dateString || dateString.length !== 10) {
			console.warn(`Format created_at tidak valid untuk buku: ${book.title}`);
			continue;
		}

		if (!map.has(dateString)) {
			map.set(dateString, []);
		}
		map.get(dateString)!.push(book);
	}

	return map;
}

/**
 * Menghasilkan data grid kalender bulanan (termasuk pad dari bulan sebelumnya/sesudahnya).
 * Konvensi grid: 7 kolom, dimulai dari Senin.
 * 
 * @param year Tahun yang aktif
 * @param month Bulan yang aktif (0-11, sesuai Date.getMonth)
 */
export function getMonthGrid(year: number, month: number): DateInfo[] {
	const grid: DateInfo[] = [];

	// Tanggal pertama di bulan tersebut
	const firstDayOfMonth = new Date(year, month, 1);
	// Tanggal terakhir di bulan tersebut (hari ke-0 dari bulan berikutnya)
	const lastDayOfMonth = new Date(year, month + 1, 0);

	// Mencari tahu hari apa tanggal pertama (0 = Minggu, 1 = Senin, ... 6 = Sabtu)
	let startDayOfWeek = firstDayOfMonth.getDay();
	
	// Konversi hari mulai dari Senin (Senin = 0, Selasa = 1, ... Minggu = 6)
	// Jika Minggu (0), ubah ke 6. Selain itu, kurangi 1.
	startDayOfWeek = startDayOfWeek === 0 ? 6 : startDayOfWeek - 1;

	// Mendapatkan tanggal sekarang (hari ini) secara lokal
	const today = new Date();
	const todayString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

	// Pad hari-hari dari bulan sebelumnya
	for (let i = startDayOfWeek - 1; i >= 0; i--) {
		const prevDate = new Date(year, month, 0 - i);
		grid.push(createDateInfo(prevDate, false, todayString));
	}

	// Masukkan hari-hari dari bulan berjalan
	for (let i = 1; i <= lastDayOfMonth.getDate(); i++) {
		const currDate = new Date(year, month, i);
		grid.push(createDateInfo(currDate, true, todayString));
	}

	// Pad hari-hari dari bulan berikutnya agar grid penuh minimal kelipatan 7 (baris lengkap)
	const remainingCells = 7 - (grid.length % 7);
	if (remainingCells < 7) {
		for (let i = 1; i <= remainingCells; i++) {
			const nextDate = new Date(year, month + 1, i);
			grid.push(createDateInfo(nextDate, false, todayString));
		}
	}
	
	// Pastikan minimal ada 6 baris agar grid tidak lompat-lompat tingginya antar bulan
	while (grid.length < 42) {
		const lastDate = grid[grid.length - 1].date;
		const nextDate = new Date(lastDate.getFullYear(), lastDate.getMonth(), lastDate.getDate() + 1);
		grid.push(createDateInfo(nextDate, false, todayString));
	}

	return grid;
}

function createDateInfo(date: Date, isCurrentMonth: boolean, todayString: string): DateInfo {
	// Pad single digits for MM and DD
	const y = date.getFullYear();
	const m = String(date.getMonth() + 1).padStart(2, '0');
	const d = String(date.getDate()).padStart(2, '0');
	const dateString = `${y}-${m}-${d}`;

	return {
		date,
		dateString,
		isCurrentMonth,
		isToday: dateString === todayString
	};
}
