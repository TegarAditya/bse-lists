import type { Book } from '../types/book';
import { fetchBooks } from '../api/books';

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
			this.error = e instanceof Error ? e.message : 'Gagal memuat data';
		} finally {
			this.loading = false;
		}
	}
}

export const booksStore = new BooksStore();
