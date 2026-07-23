import type { IFuseOptions } from 'fuse.js';
import type { Book } from '../types/book';

export const fuseOptions: IFuseOptions<Book> = {
	keys: [
		{ name: 'title', weight: 0.5 },
		{ name: 'subject', weight: 0.2 },
		{ name: 'isbn', weight: 0.15 },
		{ name: 'publisher', weight: 0.15 }
	],
	threshold: 0.4,
	distance: 100, // Optimize search speed by limiting distance
	minMatchCharLength: 2
};
