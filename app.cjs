/* eslint-disable @typescript-eslint/no-require-imports */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

/**
 * Load .env file from the application root if it exists without overriding
 * environment variables already configured in cPanel "Setup Node.js App".
 */
function loadDotEnvIfPresent() {
	const envPath = path.join(__dirname, '.env');
	if (!fs.existsSync(envPath)) {
		return;
	}

	const raw = fs.readFileSync(envPath, 'utf8');
	for (const line of raw.split(/\r?\n/)) {
		const trimmed = line.trim();
		if (!trimmed || trimmed.startsWith('#')) {
			continue;
		}

		const normalized = trimmed.startsWith('export ') ? trimmed.slice(7).trim() : trimmed;
		const eqIndex = normalized.indexOf('=');
		if (eqIndex <= 0) {
			continue;
		}

		const key = normalized.slice(0, eqIndex).trim();
		let value = normalized.slice(eqIndex + 1).trim();

		if (
			(value.startsWith('"') && value.endsWith('"')) ||
			(value.startsWith("'") && value.endsWith("'"))
		) {
			value = value.slice(1, -1);
		} else {
			const commentIndex = value.indexOf(' #');
			if (commentIndex !== -1) {
				value = value.slice(0, commentIndex).trim();
			}
		}

		if (process.env[key] === undefined) {
			process.env[key] = value;
		}
	}
}

loadDotEnvIfPresent();

// Safe production defaults for cPanel Phusion Passenger / reverse-proxy hosting
process.env.HOST ??= '0.0.0.0';
process.env.PORT ??= '3000';
// 25 MB to support multi-file simulation booking uploads & 5 MB CMS image uploads
process.env.BODY_SIZE_LIMIT ??= '26214400';
process.env.XFF_DEPTH ??= '1';

// Prevent 403 CSRF errors behind cPanel Apache/Nginx/LiteSpeed when ORIGIN is not explicitly set
if (!process.env.ORIGIN) {
	process.env.PROTOCOL_HEADER ??= 'x-forwarded-proto';
	process.env.HOST_HEADER ??= 'x-forwarded-host';
}

import('./build/index.js').catch((err) => {
	console.error('[cPanel Startup] Failed to start SvelteKit server:', err);
	process.exit(1);
});
