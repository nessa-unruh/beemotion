import { config, REVISAO } from '../config';
export const GET = () => new Response(REVISAO ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n${config.dominio ? `Sitemap: ${new URL('sitemap.xml', config.dominio)}\n` : ''}`);
