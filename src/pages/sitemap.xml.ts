import type { APIRoute } from 'astro';
import { LASTMOD, PAGES, pageUrl } from '../data/site-pages.mjs';

function entry(lang: 'en' | 'pl', page: (typeof PAGES)[number]) {
	const loc = pageUrl(lang, page.path);
	return [
		'  <url>',
		`    <loc>${loc}</loc>`,
		`    <lastmod>${LASTMOD}</lastmod>`,
		`    <changefreq>${page.changefreq}</changefreq>`,
		`    <priority>${page.priority}</priority>`,
		`    <xhtml:link rel="alternate" hreflang="en" href="${pageUrl('en', page.path)}" />`,
		`    <xhtml:link rel="alternate" hreflang="pl" href="${pageUrl('pl', page.path)}" />`,
		`    <xhtml:link rel="alternate" hreflang="x-default" href="${pageUrl('en', page.path)}" />`,
		'  </url>',
	].join('\n');
}

export const GET: APIRoute = () => {
	const urls = PAGES.flatMap((page) => [entry('en', page), entry('pl', page)]);
	const xml = [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
		...urls,
		'</urlset>',
		'',
	].join('\n');
	return new Response(xml, {
		headers: { 'Content-Type': 'application/xml; charset=utf-8' },
	});
};
