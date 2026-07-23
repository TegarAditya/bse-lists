import type { Book } from '../types/book';
import { fetchBooks } from '../api/books';

class BooksStore {
	data = $state<Book[]>([]);
	loading = $state(true);
	error = $state<string | null>(null);

	private fetchPromise: Promise<void> | null = null;

	async load() {
		if (this.data.length > 0) return;
		if (this.fetchPromise) return this.fetchPromise;

		this.loading = true;
		this.error = null;

		this.fetchPromise = (async () => {
			try {
				this.data = await fetchBooks();
			} catch (e) {
				this.error = e instanceof Error ? e.message : 'Gagal memuat data';
			} finally {
				this.loading = false;
			}
		})();

		return this.fetchPromise;
	}
}

export const booksStore = new BooksStore();
