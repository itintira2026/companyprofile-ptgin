export function getFormString(formData: FormData, key: string, fallback = ''): string {
	const value = formData.get(key);
	return typeof value === 'string' ? value : fallback;
}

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

export interface InlineSegment {
	type: 'text' | 'strong' | 'em';
	text: string;
}

export type ArticleBlock =
	| { type: 'heading'; level: 2 | 3; segments: InlineSegment[] }
	| { type: 'ul'; items: InlineSegment[][] }
	| { type: 'ol'; items: InlineSegment[][] }
	| { type: 'paragraph'; segments: InlineSegment[] };

export function parseInlineSegments(input: string): InlineSegment[] {
	const segments: InlineSegment[] = [];
	const tokenRegex = /(\*\*([^*]+)\*\*|\*([^*]+)\*)/g;
	let lastIndex = 0;
	let match: RegExpExecArray | null;

	while ((match = tokenRegex.exec(input)) !== null) {
		if (match.index > lastIndex) {
			segments.push({ type: 'text', text: input.slice(lastIndex, match.index) });
		}
		if (match[2] !== undefined) {
			segments.push({ type: 'strong', text: match[2] });
		} else if (match[3] !== undefined) {
			segments.push({ type: 'em', text: match[3] });
		}
		lastIndex = tokenRegex.lastIndex;
	}

	if (lastIndex < input.length) {
		segments.push({ type: 'text', text: input.slice(lastIndex) });
	}

	return segments.length > 0 ? segments : [{ type: 'text', text: input }];
}

export function parseArticleBlocks(content: string): ArticleBlock[] {
	const blocks: ArticleBlock[] = [];
	const rawChunks = content
		.split(/\r?\n\r?\n+/)
		.map((chunk) => chunk.trim())
		.filter(Boolean);

	for (const chunk of rawChunks) {
		const lines = chunk
			.split(/\r?\n/)
			.map((l) => l.trim())
			.filter(Boolean);
		if (lines.length === 0) continue;

		let idx = 0;
		while (idx < lines.length) {
			const line = lines[idx];
			if (/^#{1,2}\s+/.test(line)) {
				blocks.push({
					type: 'heading',
					level: 2,
					segments: parseInlineSegments(line.replace(/^#{1,2}\s+/, ''))
				});
				idx += 1;
			} else if (/^#{3,6}\s+/.test(line)) {
				blocks.push({
					type: 'heading',
					level: 3,
					segments: parseInlineSegments(line.replace(/^#{3,6}\s+/, ''))
				});
				idx += 1;
			} else if (/^[-*•]\s+/.test(line)) {
				const items: InlineSegment[][] = [];
				while (idx < lines.length && /^[-*•]\s+/.test(lines[idx])) {
					items.push(parseInlineSegments(lines[idx].replace(/^[-*•]\s+/, '')));
					idx += 1;
				}
				blocks.push({ type: 'ul', items });
			} else if (/^\d+\.\s+/.test(line)) {
				const items: InlineSegment[][] = [];
				while (idx < lines.length && /^\d+\.\s+/.test(lines[idx])) {
					items.push(parseInlineSegments(lines[idx].replace(/^\d+\.\s+/, '')));
					idx += 1;
				}
				blocks.push({ type: 'ol', items });
			} else {
				const paraLines: string[] = [];
				while (
					idx < lines.length &&
					!/^#{1,6}\s+/.test(lines[idx]) &&
					!/^[-*•]\s+/.test(lines[idx]) &&
					!/^\d+\.\s+/.test(lines[idx])
				) {
					paraLines.push(lines[idx]);
					idx += 1;
				}
				blocks.push({
					type: 'paragraph',
					segments: parseInlineSegments(paraLines.join(' '))
				});
			}
		}
	}

	return blocks;
}
