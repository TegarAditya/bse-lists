import type { Book, ApiResponse } from '../types/book';

export class ApiError extends Error {
	constructor(message: string) {
		super(message);
		this.name = 'ApiError';
	}
}

export async function fetchBooks(): Promise<Book[]> {
	try {
		const response = await fetch(
			'https://buku.kemendikdasmen.go.id/service/api/catalogue/getPenggerakTextBooks?limit=2000&offset=0'
		);

		if (!response.ok) {
			throw new ApiError(`Network error: ${response.status} ${response.statusText}`);
		}

		const data: ApiResponse = await response.json();

		if (data.status !== 'success') {
			throw new ApiError('Failed to fetch data: API status was not success');
		}

		return data.results.map((book) => {
			let formattedSubject = book.subject?.trim().replace(/[_-]/g, ' ') || '-';
			if (formattedSubject !== '-') {
				if (formattedSubject.length <= 4) {
					formattedSubject = formattedSubject.toUpperCase();
				} else {
					formattedSubject = formattedSubject
						.toLowerCase()
						.replace(/\b\w/g, (char) => char.toUpperCase());
				}
			}
			let formattedClass = '-';
			if (book.class && String(book.class).toLowerCase() !== 'null') {
				const num = parseInt(String(book.class).replace(/\D/g, ''), 10);
				if (!isNaN(num)) {
					formattedClass = num.toString();
				} else {
					formattedClass = String(book.class).trim() || '-';
				}
			}

			let formattedLevel = book.level ? String(book.level).trim().toUpperCase() : '-';
			if (formattedLevel !== '-') {
				formattedLevel = formattedLevel.replace('MTS', 'MTs');
				if (formattedLevel === 'DIKSUS') formattedLevel = 'Diksus';
			}

			return {
				...book,
				subject: formattedSubject,
				class: formattedClass,
				level: formattedLevel
			};
		});
	} catch (error) {
		if (error instanceof ApiError) {
			throw error;
		}
		throw new ApiError(error instanceof Error ? error.message : 'Unknown error occurred');
	}
}
