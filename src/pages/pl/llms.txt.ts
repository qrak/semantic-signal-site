import type { APIRoute } from 'astro';
import { llmsText } from '../../data/llms-copy.mjs';

export const GET: APIRoute = () =>
	new Response(llmsText('pl'), {
		headers: { 'Content-Type': 'text/plain; charset=utf-8' },
	});
