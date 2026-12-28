import { config } from '../config';
const paginas = config.dominio ? ['', 'privacidade'].map((p) => `<url><loc>${new URL(p, config.dominio!)}</loc></url>`).join('') : '';
export const GET = () => new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paginas}</urlset>`, { headers: { 'content-type': 'application/xml' } });
