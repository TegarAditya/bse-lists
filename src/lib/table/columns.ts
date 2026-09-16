import type { ColumnDef } from '@tanstack/svelte-table';
import type { Book } from '../types/book';
import BookImageCell from '../components/BookImageCell.svelte';
import BookTitleCell from '../components/BookTitleCell.svelte';
import BookStatusCell from '../components/BookStatusCell.svelte';
import BookActionCell from '../components/BookActionCell.svelte';
import BookQrCell from '../components/BookQrCell.svelte';

export const columns: ColumnDef<Book>[] = [
	{
		id: 'image',
		header: 'Cover',
		accessorKey: 'image',
		enableSorting: false,
		enableColumnFilter: false,
		cell: (info) => ({
			component: BookImageCell,
			props: {
				src: info.getValue() as string,
				alt: info.row.original.title
			}
		})
	},
	{
		accessorKey: 'title',
		header: 'Judul',
		enableSorting: true,
		enableColumnFilter: true,
		cell: (info) => ({
			component: BookTitleCell,
			props: {
				title: info.getValue() as string
			}
		})
	},
	{
		accessorKey: 'level',
		header: 'Jenjang',
		enableSorting: true,
		enableColumnFilter: true
	},
	{
		accessorKey: 'class',
		header: 'Kelas',
		enableSorting: true,
		sortingFn: 'alphanumeric',
		enableColumnFilter: true
	},
	{
		accessorKey: 'subject',
		header: 'Mapel',
		enableSorting: true,
		enableColumnFilter: true
	},
	{
		accessorKey: 'curriculum',
		header: 'Kurikulum',
		enableSorting: true,
		enableColumnFilter: true
	},
	{
		accessorKey: 'publisher',
		header: 'Penerbit',
		enableSorting: true,
		enableColumnFilter: true
	},
	{
		accessorKey: 'isbn',
		header: 'ISBN',
		enableSorting: false,
		enableColumnFilter: true
	},
	{
		accessorKey: 'published_year',
		header: 'Tahun Terbit',
		enableSorting: true,
		enableColumnFilter: true,
		cell: (info) => {
			const val = info.getValue() as string;
			if (!val) return '-';
			const match = val.match(/\b(19|20)\d{2}\b/);
			return match ? match[0] : val;
		}
	},
	{
		accessorKey: 'status',
		header: 'Status',
		enableSorting: true,
		enableColumnFilter: true,
		cell: (info) => ({
			component: BookStatusCell,
			props: {
				status: info.getValue() as string
			}
		})
	},
	{
		accessorKey: 'created_at',
		header: 'Tanggal Submit',
		enableSorting: true,
		enableColumnFilter: false,
		cell: (info) => {
			const val = info.getValue() as string;
			if (!val) return '-';
			try {
				return new Intl.DateTimeFormat('id-ID', {
					day: 'numeric',
					month: 'short',
					year: 'numeric',
					hour: '2-digit',
					minute: '2-digit',
					hour12: false
				}).format(new Date(val + ' UTC'));
			} catch {
				return val;
			}
		}
	},
	{
		id: 'actions',
		header: 'Aksi',
		accessorKey: 'attachment',
		enableSorting: false,
		enableColumnFilter: false,
		cell: (info) => ({
			component: BookActionCell,
			props: {
				attachment: info.getValue() as string
			}
		})
	},
	{
		id: 'qr',
		header: 'Lihat QR',
		accessorKey: 'isbn',
		enableSorting: false,
		enableColumnFilter: false,
		cell: (info) => ({
			component: BookQrCell,
			props: {
				isbn: info.getValue() as string
			}
		})
	}
];
