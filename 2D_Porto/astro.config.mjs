// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** @param {import('node:http').IncomingMessage} req */
async function readJsonBody(req) {
  let body = '';
  for await (const chunk of req) {
    body += chunk;
  }
  return JSON.parse(body || '{}');
}

/**
 * @param {import('node:http').ServerResponse} res
 * @param {number} statusCode
 * @param {unknown} payload
 */
function sendJson(res, statusCode, payload) {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.statusCode = statusCode;
  res.end(JSON.stringify(payload));
}

/**
 * @param {unknown} raw
 * @param {number} maxLen
 * @returns {string}
 */
function sanitizeDevText(raw, maxLen) {
  return typeof raw === 'string'
    ? raw.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLen)
    : '';
}

function devSocialApiPlugin() {
  /** @type {Array<{ id: string; name: string; org?: string; badgeRole: string; avatar: string; stamp: string; message: string; createdAt: string }>} */
  const entries = [
    {
      id: 'seed-1',
      name: 'Sarah K.',
      org: 'Cloud & AI Talent Acquisition',
      badgeRole: 'Recruiter',
      avatar: '⚡',
      stamp: '💼 Recruiter Visited',
      message: 'Loved the interactive town concept and live system architecture cards. Super memorable portfolio!',
      createdAt: '2026-11-14T09:30:00.000Z',
    },
    {
      id: 'seed-2',
      name: 'Dr. Hendra R.',
      org: 'ITENAS Informatics Mentor',
      badgeRole: 'Fellow Developer',
      avatar: '🧬',
      stamp: '🚀 10/10 Engineering',
      message: '99.56% thesis benchmark plus TensorRT FP16 edge vision pipeline — solid engineering rigor.',
      createdAt: '2026-11-12T14:20:00.000Z',
    },
    {
      id: 'seed-3',
      name: 'Rafi P.',
      org: 'Backend Guild',
      badgeRole: 'Fellow Developer',
      avatar: '🔥',
      stamp: '💡 Great Architecture',
      message: 'FoodLink Kafka outbox + Redis mutex lock deep dive in Dev Center is genuinely insightful.',
      createdAt: '2026-11-10T18:45:00.000Z',
    },
    {
      id: 'seed-4',
      name: 'Nadia W.',
      org: 'Kanto Explorer',
      badgeRole: 'Trainer',
      avatar: '🌙',
      stamp: '🌟 Awesome Portfolio!',
      message: 'Found Digi-Sanctuary and took a PokéSnap with Lunala at sunset! GG on the pixel art.',
      createdAt: '2026-11-08T11:10:00.000Z',
    },
  ];

  /** @type {Record<string, { impressive: number; cool: number; arch: number }>} */
  const reactions = {
    aeroscan: { impressive: 18, cool: 14, arch: 11 },
    foodlink: { impressive: 15, cool: 11, arch: 16 },
    thesis: { impressive: 14, cool: 9, arch: 12 },
    'omr-grader': { impressive: 9, cool: 10, arch: 7 },
    foodrescue: { impressive: 11, cool: 8, arch: 9 },
    inception: { impressive: 8, cool: 7, arch: 6 },
    'rc-tank': { impressive: 12, cool: 15, arch: 8 },
  };

  return {
    name: 'dev-social-api-plugin',
    // @ts-ignore
    configureServer(server) {
      // @ts-ignore
      server.middlewares.use('/api/guestbook', async (req, res, next) => {
        if (req.method === 'GET') {
          return sendJson(res, 200, { entries, source: 'memory' });
        }
        if (req.method === 'POST') {
          try {
            const body = await readJsonBody(req);
            const message = sanitizeDevText(body.message, 160);
            if (message.length < 2) {
              return sendJson(res, 400, { error: 'Message must be between 2 and 160 characters.' });
            }
            const allowedRoles = ['Recruiter', 'Fellow Developer', 'Trainer', 'Guest'];
            const rawRole = sanitizeDevText(body.badgeRole, 24);
            const entry = {
              id: `gb-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              name: sanitizeDevText(body.name, 36) || 'Trainer Guest',
              org: sanitizeDevText(body.org, 44) || undefined,
              badgeRole: allowedRoles.includes(rawRole) ? rawRole : 'Guest',
              avatar: sanitizeDevText(body.avatar, 8) || '🧢',
              stamp: sanitizeDevText(body.stamp, 36) || '🌟 Awesome Portfolio!',
              message,
              createdAt: new Date().toISOString(),
            };
            entries.unshift(entry);
            if (entries.length > 50) entries.length = 50;
            return sendJson(res, 201, { entry, entries, source: 'memory' });
          } catch {
            return sendJson(res, 400, { error: 'Invalid JSON payload.' });
          }
        }
        return next();
      });

      // @ts-ignore
      server.middlewares.use('/api/reactions', async (req, res, next) => {
        if (req.method === 'GET') {
          return sendJson(res, 200, { counts: reactions, source: 'memory' });
        }
        if (req.method === 'POST') {
          try {
            const body = await readJsonBody(req);
            const projectId = sanitizeDevText(body.projectId, 32).toLowerCase();
            const rawKind = sanitizeDevText(body.kind, 16);
            const delta = body.delta === -1 ? -1 : 1;
            if (!projectId || !/^[a-z0-9-]+$/.test(projectId)) {
              return sendJson(res, 400, { error: 'Invalid projectId.' });
            }
            if (rawKind !== 'impressive' && rawKind !== 'cool' && rawKind !== 'arch') {
              return sendJson(res, 400, { error: 'Invalid reaction kind.' });
            }
            const cur = reactions[projectId] || { impressive: 0, cool: 0, arch: 0 };
            cur[rawKind] = Math.max(0, (cur[rawKind] || 0) + delta);
            reactions[projectId] = cur;
            return sendJson(res, 200, { projectId, counts: reactions, source: 'memory' });
          } catch {
            return sendJson(res, 400, { error: 'Invalid JSON payload.' });
          }
        }
        return next();
      });
    },
  };
}

function townEditorDevPlugin() {
  return {
    name: 'town-editor-dev-plugin',
    // @ts-ignore
    configureServer(server) {
      // @ts-ignore
      server.middlewares.use('/api/dev/save-town', async (req, res, next) => {
        if (req.method === 'POST') {
          const hostHeader = String(req.headers.host || '').split(':')[0];
          const originHeader = req.headers.origin ? String(req.headers.origin) : '';
          let originAllowed = true;
          if (originHeader) {
            try {
              const originHost = new URL(originHeader).hostname;
              originAllowed = originHost === 'localhost' || originHost === '127.0.0.1';
            } catch {
              originAllowed = false;
            }
          }
          if ((hostHeader !== 'localhost' && hostHeader !== '127.0.0.1') || !originAllowed) {
            return sendJson(res, 403, { success: false, error: 'Forbidden: local dev access only.' });
          }

          try {
            const data = await readJsonBody(req);
            const targetWorld =
              data?.target === 'digimon'
                ? 'digimon'
                : data?.target === 'kingdom'
                  ? 'kingdom'
                  : data?.target === 'dark-castle'
                    ? 'dark-castle'
                    : data?.target === 'harbour'
                      ? 'harbour'
                      : data?.target === 'sky-castle'
                        ? 'sky-castle'
                        : 'town';
            const targetFile =
              targetWorld === 'digimon'
                ? './src/data/digimonLayout.json'
                : targetWorld === 'kingdom'
                  ? './src/data/kingdomLayout.json'
                  : targetWorld === 'dark-castle'
                    ? './src/data/darkCastleLayout.json'
                    : targetWorld === 'harbour'
                      ? './src/data/harbourLayout.json'
                      : targetWorld === 'sky-castle'
                        ? './src/data/skyCastleLayout.json'
                        : './src/data/townLayout.json';
            const targetPath = fileURLToPath(new URL(targetFile, import.meta.url));
            await fs.mkdir(path.dirname(targetPath), { recursive: true });
            const payload = {
              version: 2,
              updatedAt: new Date().toISOString(),
              buildings: Array.isArray(data.buildings) ? data.buildings : [],
              tiles: Array.isArray(data.tiles) ? data.tiles : []
            };
            await fs.writeFile(targetPath, JSON.stringify(payload, null, 2), 'utf-8');
            res.setHeader('Content-Type', 'application/json');
            res.statusCode = 200;
            res.end(
              JSON.stringify({
                success: true,
                target: targetWorld,
                message: `Saved ${targetWorld} layout to disk successfully`,
              })
            );
          } catch (err) {
            res.setHeader('Content-Type', 'application/json');
            res.statusCode = 500;
            res.end(JSON.stringify({ success: false, error: String(err) }));
          }
        } else {
          next();
        }
      });

      // @ts-ignore
      server.middlewares.use('/api/dev/save-digimon-scales', async (req, res, next) => {
        if (req.method === 'POST') {
          const hostHeader = String(req.headers.host || '').split(':')[0];
          const originHeader = req.headers.origin ? String(req.headers.origin) : '';
          let originAllowed = true;
          if (originHeader) {
            try {
              const originHost = new URL(originHeader).hostname;
              originAllowed = originHost === 'localhost' || originHost === '127.0.0.1';
            } catch {
              originAllowed = false;
            }
          }
          if ((hostHeader !== 'localhost' && hostHeader !== '127.0.0.1') || !originAllowed) {
            return sendJson(res, 403, { success: false, error: 'Forbidden: local dev access only.' });
          }

          try {
            const data = await readJsonBody(req);
            const rawOverrides = data?.overrides && typeof data.overrides === 'object' ? data.overrides : {};
            const validClasses = new Set(['humanoid', 'winged_knight', 'heavy_beast', 'giant_colossus']);
            /** @type {Record<string, { sizeClass: string; targetHeight: number }>} */
            const sanitized = {};
            for (const [id, spec] of Object.entries(rawOverrides)) {
              const cleanId = String(id || '').trim();
              if (!cleanId || !spec || typeof spec !== 'object') continue;
              const rawH = Number(/** @type {any} */ (spec).targetHeight);
              if (!Number.isFinite(rawH)) continue;
              const clampedH = Math.max(22, Math.min(72, Math.round(rawH)));
              const rawClass = String(/** @type {any} */ (spec).sizeClass || '');
              const inferredClass =
                clampedH <= 33
                  ? 'humanoid'
                  : clampedH <= 37
                    ? 'winged_knight'
                    : clampedH <= 41
                      ? 'heavy_beast'
                      : 'giant_colossus';
              sanitized[cleanId] = {
                sizeClass: validClasses.has(rawClass) ? rawClass : inferredClass,
                targetHeight: clampedH,
              };
            }

            const targetPath = fileURLToPath(new URL('./src/data/digimonScaleOverrides.json', import.meta.url));
            await fs.mkdir(path.dirname(targetPath), { recursive: true });
            const payload = {
              version: 1,
              updatedAt: new Date().toISOString(),
              overrides: sanitized,
            };
            await fs.writeFile(targetPath, JSON.stringify(payload, null, 2) + '\n', 'utf-8');
            const count = Object.keys(sanitized).length;
            sendJson(res, 200, {
              success: true,
              count,
              message: `Saved ${count} custom Digimon scale(s) to src/data/digimonScaleOverrides.json`,
            });
          } catch (err) {
            sendJson(res, 500, { success: false, error: String(err) });
          }
        } else {
          next();
        }
      });

      // @ts-ignore
      server.middlewares.use('/api/dev/save-mount-presets', async (req, res, next) => {
        if (req.method === 'POST') {
          const hostHeader = String(req.headers.host || '').split(':')[0];
          const originHeader = String(req.headers.origin || '');
          let originAllowed = true;
          if (originHeader) {
            try {
              const originHost = new URL(originHeader).hostname;
              originAllowed = originHost === 'localhost' || originHost === '127.0.0.1';
            } catch {
              originAllowed = false;
            }
          }
          if ((hostHeader !== 'localhost' && hostHeader !== '127.0.0.1') || !originAllowed) {
            return sendJson(res, 403, { success: false, error: 'Forbidden: local dev access only.' });
          }

          try {
            const data = await readJsonBody(req);
            const validPresets = new Set(['auto', 'left', 'center', 'right', 'back']);
            const validLayers = new Set(['auto', 'front', 'back']);
            const validPostures = new Set(['saddle', 'shoulder', 'pillion', 'aura-platform']);
            const validDirs = ['down', 'up', 'left', 'right', 'ne', 'se', 'sw', 'nw'];
            const clampScale = (v) => {
              const n = Number(v);
              if (!Number.isFinite(n)) return 1;
              return Math.round(Math.max(0.6, Math.min(1.8, n)) * 100) / 100;
            };
            const clampMountScale = (v) => {
              const n = Number(v);
              if (!Number.isFinite(n)) return 1.2;
              return Math.round(Math.max(1.0, Math.min(1.6, n)) * 100) / 100;
            };
            const clampOff = (v) => {
              const n = Number(v);
              if (!Number.isFinite(n)) return 0;
              return Math.max(-48, Math.min(48, Math.round(n)));
            };
            const clampWalkDelta = (v) => {
              const n = Number(v);
              if (!Number.isFinite(n)) return 0;
              return Math.max(-24, Math.min(24, Math.round(n)));
            };
            const sanitizePreset = (raw, allowExtras = true) => {
              const src = raw && typeof raw === 'object' ? /** @type {Record<string, any>} */ (raw) : {};
              /** @type {Record<string, any>} */
              const out = {
                ...(allowExtras ? { version: 2 } : {}),
                preset: validPresets.has(src.preset) ? src.preset : 'auto',
                offsetX: clampOff(src.offsetX),
                offsetY: clampOff(src.offsetY),
                layer: validLayers.has(src.layer) ? src.layer : 'auto',
                mirrorSides: src.mirrorSides !== false,
              };
              if (allowExtras && src.riderScale !== undefined) {
                out.riderScale = clampScale(src.riderScale);
              }
              if (allowExtras && validPostures.has(src.postureOverride)) {
                out.postureOverride = src.postureOverride;
              }
              if (allowExtras && src.mountScale !== undefined) {
                out.mountScale = clampMountScale(src.mountScale);
              }
              if (allowExtras && src.seatShadow && typeof src.seatShadow === 'object') {
                const rx = Number(src.seatShadow.rx);
                const ry = Number(src.seatShadow.ry);
                out.seatShadow = {
                  rx: Number.isFinite(rx) ? Math.max(2, Math.min(14, Math.round(rx * 10) / 10)) : 5,
                  ry: Number.isFinite(ry) ? Math.max(1, Math.min(8, Math.round(ry * 10) / 10)) : 2.1,
                  visible: src.seatShadow.visible !== false,
                };
              }
              if (allowExtras && (src.status === 'verified' || src.status === 'draft')) {
                out.status = src.status;
              }
              if (allowExtras && Array.isArray(src.tags) && src.tags.length > 0) {
                out.tags = src.tags
                  .map((t) => sanitizeDevText(t, 24).toLowerCase())
                  .filter(Boolean)
                  .slice(0, 8);
              }
              if (allowExtras && typeof src.updatedAt === 'number' && Number.isFinite(src.updatedAt)) {
                out.updatedAt = src.updatedAt;
              }
              if (src.dirOverrides && typeof src.dirOverrides === 'object') {
                /** @type {Record<string, any>} */
                const dirs = {};
                let hasDir = false;
                for (const d of validDirs) {
                  const dv = src.dirOverrides[d];
                  if (!dv || typeof dv !== 'object') continue;
                  /** @type {Record<string, any>} */
                  const dirOut = {
                    offsetX: clampOff(dv.offsetX),
                    offsetY: clampOff(dv.offsetY),
                    ...(validLayers.has(dv.layer) ? { layer: dv.layer } : {}),
                  };
                  if (allowExtras && typeof dv.riderScale === 'number' && Number.isFinite(dv.riderScale)) {
                    dirOut.riderScale = clampScale(dv.riderScale);
                  }
                  if (allowExtras && dv.flipRider) {
                    dirOut.flipRider = true;
                  }
                  if (allowExtras && Array.isArray(dv.walkKeys) && dv.walkKeys.length > 0) {
                    const wks = dv.walkKeys.slice(0, 4).map((wk) => ({
                      dx: clampWalkDelta(wk?.dx),
                      dy: clampWalkDelta(wk?.dy),
                    }));
                    while (wks.length < 4) wks.push({ dx: 0, dy: 0 });
                    if (wks.some((k) => k.dx !== 0 || k.dy !== 0)) {
                      dirOut.walkKeys = wks;
                    }
                  }
                  dirs[d] = dirOut;
                  hasDir = true;
                }
                if (hasDir) out.dirOverrides = dirs;
              }
              return out;
            };

            const playerScale = clampScale(data?.playerScale);
            const globalRidePosition = sanitizePreset(data?.globalRidePosition, false);
            const rawMounts = data?.mounts && typeof data.mounts === 'object' ? data.mounts : {};
            /** @type {Record<string, any>} */
            const sanitizedMounts = {};
            for (const key of Object.keys(rawMounts).sort()) {
              const cleanKey = String(key || '').trim().toLowerCase();
              if (!/^[a-z0-9_-]{1,64}$/.test(cleanKey)) continue;
              sanitizedMounts[cleanKey] = sanitizePreset(rawMounts[key], true);
            }

            const targetPath = fileURLToPath(new URL('./src/data/mountRidePresets.json', import.meta.url));
            await fs.mkdir(path.dirname(targetPath), { recursive: true });
            const payload = {
              version: 2,
              updatedAt: new Date().toISOString(),
              playerScale,
              globalRidePosition,
              mounts: sanitizedMounts,
            };
            await fs.writeFile(targetPath, JSON.stringify(payload, null, 2) + '\n', 'utf-8');
            const count = Object.keys(sanitizedMounts).length;
            sendJson(res, 200, {
              success: true,
              count,
              message: `Saved ${count} mount ride preset(s) to src/data/mountRidePresets.json`,
            });
          } catch (err) {
            sendJson(res, 500, { success: false, error: String(err) });
          }
        } else {
          next();
        }
      });

      // @ts-ignore
      server.middlewares.use('/api/dev/save-ride-templates', async (req, res, next) => {
        if (req.method === 'POST') {
          const hostHeader = String(req.headers.host || '').split(':')[0];
          const originHeader = String(req.headers.origin || '');
          let originAllowed = true;
          if (originHeader) {
            try {
              const originHost = new URL(originHeader).hostname;
              originAllowed = originHost === 'localhost' || originHost === '127.0.0.1';
            } catch {
              originAllowed = false;
            }
          }
          if ((hostHeader !== 'localhost' && hostHeader !== '127.0.0.1') || !originAllowed) {
            return sendJson(res, 403, { success: false, error: 'Forbidden: local dev access only.' });
          }

          try {
            const data = await readJsonBody(req);
            const rawTemplates = Array.isArray(data?.templates) ? data.templates : [];
            const validPostures = new Set(['saddle', 'shoulder', 'pillion', 'aura-platform']);
            const validPresets = new Set(['auto', 'left', 'center', 'right', 'back']);
            const validLayers = new Set(['auto', 'front', 'back']);
            const validDirs = ['down', 'up', 'left', 'right', 'ne', 'se', 'sw', 'nw'];
            const clampRel = (v) => {
              const n = Number(v);
              if (!Number.isFinite(n)) return 0;
              return Math.round(Math.max(-1.5, Math.min(1.5, n)) * 1000) / 1000;
            };
            const sanitized = rawTemplates
              .filter((t) => t && typeof t === 'object')
              .slice(0, 64)
              .map((t) => {
                const dirs = {};
                if (t.dirRel && typeof t.dirRel === 'object') {
                  for (const d of validDirs) {
                    const dv = t.dirRel[d];
                    if (!dv || typeof dv !== 'object') continue;
                    dirs[d] = {
                      relX: clampRel(dv.relX),
                      relY: clampRel(dv.relY),
                      layer: validLayers.has(dv.layer) ? dv.layer : 'auto',
                      ...(typeof dv.riderScale === 'number' && Number.isFinite(dv.riderScale)
                        ? { riderScale: Math.round(Math.max(0.6, Math.min(1.8, dv.riderScale)) * 100) / 100 }
                        : {}),
                      ...(dv.flipRider ? { flipRider: true } : {}),
                    };
                  }
                }
                return {
                  id: sanitizeDevText(t.id, 48).toLowerCase().replace(/[^a-z0-9_-]/g, '-') || `tpl-${Date.now()}`,
                  name: sanitizeDevText(t.name, 40) || 'Custom Template',
                  description: sanitizeDevText(t.description, 100) || '',
                  builtin: Boolean(t.builtin),
                  posture: validPostures.has(t.posture) ? t.posture : 'saddle',
                  preset: validPresets.has(t.preset) ? t.preset : 'auto',
                  mirrorSides: t.mirrorSides !== false,
                  ...(typeof t.riderScale === 'number' && Number.isFinite(t.riderScale)
                    ? { riderScale: Math.round(Math.max(0.6, Math.min(1.8, t.riderScale)) * 100) / 100 }
                    : {}),
                  ...(typeof t.mountScale === 'number' && Number.isFinite(t.mountScale)
                    ? { mountScale: Math.round(Math.max(1.0, Math.min(1.6, t.mountScale)) * 100) / 100 }
                    : {}),
                  dirRel: dirs,
                };
              });

            const targetPath = fileURLToPath(new URL('./src/data/rideTemplates.json', import.meta.url));
            await fs.mkdir(path.dirname(targetPath), { recursive: true });
            await fs.writeFile(
              targetPath,
              JSON.stringify({ version: 1, updatedAt: new Date().toISOString(), templates: sanitized }, null, 2) + '\n',
              'utf-8'
            );
            sendJson(res, 200, {
              success: true,
              count: sanitized.length,
              message: `Saved ${sanitized.length} ride template(s) to src/data/rideTemplates.json`,
            });
          } catch (err) {
            sendJson(res, 500, { success: false, error: String(err) });
          }
        } else {
          next();
        }
      });
    }
  };
}

// https://astro.build/config
export default defineConfig({
  // Update this once the Cloudflare Worker has a custom domain.
  site: 'https://zulfan-town.workers.dev',
  output: 'static',
  trailingSlash: 'ignore',
  redirects: {
    '/town': '/',
  },
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  build: { format: 'directory' },
  vite: {
    plugins: [tailwindcss(), townEditorDevPlugin(), devSocialApiPlugin()],
    worker: { format: 'es' },
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: 'town-config',
                test: /(src[\\/]engine[\\/](townConfig|historyManager)\.ts|src[\\/]data[\\/]townLayout\.json)/,
                priority: 20,
              },
              {
                name: 'town-biomes',
                test: /src[\\/]engine[\\/]world[\\/]town(Biome|Cliff)Renderer\.ts/,
                priority: 18,
              },
              {
                name: 'town-background',
                test: /src[\\/]engine[\\/](townBackground\.ts|world[\\/]townPokemonBuildings\.ts)/,
                priority: 18,
              },
              {
                name: 'town-pokemon-fx',
                test: /src[\\/]engine[\\/]townPokemon(Fx|Overworld)\.ts/,
                priority: 16,
              },
              {
                name: 'town-pokemon-assets',
                test: /src[\\/]engine[\\/](pokemon(PMDAnimator|Companions)|.*Sprite)\.ts/,
                priority: 16,
              },
              {
                name: 'town-interiors',
                test: /src[\\/]engine[\\/](home|dev|lab|arcade|reception|mart|tower|towerLounge|cafe|arena|garden|contest|neighbour)Scene\.ts/,
                priority: 15,
              },
              {
                name: 'world-realms',
                test: /src[\\/]engine[\\/]((cathedral|forge|manor|vault)Scene\.ts|(digi|kingdom|darkCastle|harbour|skyCastle|darkInterior|kingdomInterior|harbourInterior|skyInterior).*\.ts|(sky|kingdom|harbour)[\\/].*\.ts|digimon.*\.ts)/,
                priority: 15,
              },
              {
                name: 'town-interactions',
                test: /src[\\/]engine[\\/]core[\\/]sceneInteractions\.ts/,
                priority: 14,
              },
              {
                name: 'town-engine',
                test: /src[\\/]engine[\\/](TownEngine\.ts|core[\\/].*\.ts|world[\\/](townGeography|townLivingFx)\.ts)/,
                priority: 12,
              },
              {
                name: 'town-editor',
                test: /src[\\/]engine[\\/]townEditor\.ts/,
                priority: 10,
              },
            ],
          },
        },
      },
    },
  },
});
