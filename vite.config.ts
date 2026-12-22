import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CONTENT_DIR = path.resolve(__dirname, 'src/content');
const MEDIA_DIR = path.resolve(__dirname, 'public/media');

const ALLOWED_FILES = new Set(['brand', 'home', 'catalog', 'pages']);
const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif', '.svg']);
const VIDEO_EXTS = new Set(['.mp4', '.mov', '.webm', '.m4v']);

function listMediaRecursive(dir: string, baseUrl = '/media'): Array<{ url: string; name: string; type: 'image' | 'video'; size: number }> {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const results: Array<{ url: string; name: string; type: 'image' | 'video'; size: number }> = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listMediaRecursive(fullPath, `${baseUrl}/${entry.name}`));
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (IMAGE_EXTS.has(ext) || VIDEO_EXTS.has(ext)) {
        const stat = fs.statSync(fullPath);
        results.push({
          url: `${baseUrl}/${entry.name}`,
          name: entry.name,
          type: VIDEO_EXTS.has(ext) ? 'video' : 'image',
          size: stat.size,
        });
      }
    }
  }
  return results.sort((a, b) => a.url.localeCompare(b.url));
}

function localStudioPlugin(): Plugin {
  return {
    name: 'lumilake-local-studio-api',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url?.startsWith('/api/studio/')) {
          return next();
        }

        const urlObj = new URL(req.url, 'http://localhost');

        // Health check
        if (urlObj.pathname === '/api/studio/health' && req.method === 'GET') {
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: true, mode: 'local-dev' }));
          return;
        }

        // List all media files in public/media
        if (urlObj.pathname === '/api/studio/media' && req.method === 'GET') {
          try {
            const items = listMediaRecursive(MEDIA_DIR);
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: true, items }));
          } catch (err) {
            res.statusCode = 500;
            res.end(JSON.stringify({ ok: false, error: String(err) }));
          }
          return;
        }

        // Save modular JSON content file(s)
        if (urlObj.pathname === '/api/studio/save' && req.method === 'POST') {
          const chunks: Buffer[] = [];
          req.on('data', (chunk) => chunks.push(Buffer.from(chunk)));
          req.on('end', () => {
            try {
              const body = JSON.parse(Buffer.concat(chunks).toString('utf-8')) as {
                files?: Record<string, unknown>;
              };
              if (!body.files || typeof body.files !== 'object') {
                res.statusCode = 400;
                res.end(JSON.stringify({ ok: false, error: 'Missing files payload' }));
                return;
              }

              fs.mkdirSync(CONTENT_DIR, { recursive: true });
              const saved: string[] = [];

              for (const [key, value] of Object.entries(body.files)) {
                if (!ALLOWED_FILES.has(key)) continue;
                const filePath = path.join(CONTENT_DIR, `${key}.json`);
                fs.writeFileSync(filePath, JSON.stringify(value, null, 2) + '\n', 'utf-8');
                saved.push(`${key}.json`);
              }

              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ ok: true, saved }));
            } catch (err) {
              res.statusCode = 500;
              res.end(JSON.stringify({ ok: false, error: String(err) }));
            }
          });
          return;
        }

        // Upload image or video binary directly into public/media/uploads/
        if (urlObj.pathname === '/api/studio/upload' && req.method === 'POST') {
          const rawName = decodeURIComponent(String(req.headers['x-file-name'] || 'upload.bin'));
          const ext = path.extname(rawName).toLowerCase();
          if (!IMAGE_EXTS.has(ext) && !VIDEO_EXTS.has(ext)) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: false, error: `Unsupported file extension: ${ext}` }));
            return;
          }

          const mediaType: 'image' | 'video' = VIDEO_EXTS.has(ext) ? 'video' : 'image';
          const folder = mediaType === 'video' ? 'videos' : 'uploads';
          const baseName = path
            .basename(rawName, ext)
            .replace(/[^a-zA-Z0-9_-]+/g, '-')
            .replace(/^-+|-+$/g, '')
            .slice(0, 48) || 'media';
          const finalName = `${Date.now()}-${baseName}${ext}`;
          const targetDir = path.join(MEDIA_DIR, folder);
          fs.mkdirSync(targetDir, { recursive: true });
          const targetPath = path.join(targetDir, finalName);

          const writeStream = fs.createWriteStream(targetPath);
          req.pipe(writeStream);

          writeStream.on('finish', () => {
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                ok: true,
                url: `/media/${folder}/${finalName}`,
                name: finalName,
                type: mediaType,
              })
            );
          });

          writeStream.on('error', (err) => {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: false, error: String(err) }));
          });
          return;
        }

        next();
      });
    },
  };
}

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react(), tailwindcss(), localStudioPlugin()],
  server: {
    port: 5173,
    host: true,
  },
});
