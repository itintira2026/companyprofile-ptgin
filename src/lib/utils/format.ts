export function formatDateId(isoDate: string | null | undefined): string {
	if (!isoDate) return '';
	const parsed = new Date(isoDate);
	if (Number.isNaN(parsed.getTime())) return '';

	return new Intl.DateTimeFormat('id-ID', {
		day: 'numeric',
		month: 'long',
		year: 'numeric'
	}).format(parsed);
}

export function formatCurrencyIdr(amount: number): string {
	return new Intl.NumberFormat('id-ID', {
		style: 'currency',
		currency: 'IDR',
		maximumFractionDigits: 0
	}).format(amount);
}

export function formatFileSize(bytes: number): string {
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
	return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function slugify(input: string): string {
	return input
		.toLowerCase()
		.normalize('NFKD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[^a-z0-9\s-]/g, '')
		.trim()
		.replace(/\s+/g, '-')
		.replace(/-+/g, '-');
}

export function normalizeWhatsApp(phone: string): string {
	const digits = phone.replace(/\D/g, '');
	if (digits.startsWith('0')) {
		return `62${digits.slice(1)}`;
	}
	if (digits.startsWith('62')) {
		return digits;
	}
	return digits;
}

export function getInitials(name: string): string {
	const parts = name.trim().split(/\s+/).filter(Boolean);
	if (parts.length === 0) return 'GIN';
	if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
	return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

export function parseArticleParagraphs(content: string): string[] {
	return content
		.split(/\r?\n\r?\n+/)
		.map((paragraph) => paragraph.trim())
		.filter(Boolean);
}
