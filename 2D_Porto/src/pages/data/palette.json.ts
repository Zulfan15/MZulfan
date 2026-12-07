import type { APIRoute } from 'astro';
import { buildPaletteItems } from '../../lib/paletteCatalog';

export type { PaletteItem } from '../../lib/paletteCatalog';
export { buildPaletteItems } from '../../lib/paletteCatalog';

export const GET: APIRoute = () => {
  const items = buildPaletteItems();
  return new Response(JSON.stringify(items), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
