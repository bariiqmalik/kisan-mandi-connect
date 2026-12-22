const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 8080;
const WEB_DIR = path.resolve(__dirname);

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.webmanifest': 'application/manifest+json; charset=utf-8',
    '.xml': 'application/xml; charset=utf-8',
    '.txt': 'text/plain; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.avif': 'image/avif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
};

const CSP_POLICY = [
    "default-src 'self'",
    "script-src 'self' https://unpkg.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://unpkg.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: blob: https://*.tile.openstreetmap.fr https://*.tile.openstreetmap.org https://server.arcgisonline.com https://unpkg.com",
    "connect-src 'self' https://nominatim.openstreetmap.org https://fonts.googleapis.com https://fonts.gstatic.com",
    "manifest-src 'self'",
    "worker-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'"
].join('; ');

const SECURITY_HEADERS = {
    'Content-Security-Policy': CSP_POLICY,
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'geolocation=(self), camera=(), microphone=()',
    'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Resource-Policy': 'same-site'
};

function sendNotFound(res) {
    const notFoundPath = path.join(WEB_DIR, '404.html');
    fs.readFile(notFoundPath, (err, content) => {
        if (err) {
            res.writeHead(404, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('404 Not Found');
            return;
        }
        res.writeHead(404, {
            ...SECURITY_HEADERS,
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-cache'
        });
        res.end(content);
    });
}

const server = http.createServer((req, res) => {
    const rawPath = (req.url || '/').split('?')[0];
    let decodedPath = '/';
    try {
        decodedPath = decodeURIComponent(rawPath);
    } catch (e) {
        res.writeHead(400, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('400 Bad Request');
        return;
    }

    if (decodedPath === '/api/mandi-prices') {
        const handler = require(path.join(WEB_DIR, 'api', 'mandi-prices.js'));
        const urlObj = new URL(req.url || '/api/mandi-prices', 'http://localhost');
        req.query = Object.fromEntries(urlObj.searchParams.entries());
        handler(req, res);
        return;
    }

    if (decodedPath === '/' || decodedPath === '') decodedPath = '/index.html';

    const relPath = decodedPath.replace(/^\/+/, '');
    const filePath = path.resolve(WEB_DIR, relPath);
    if (filePath !== WEB_DIR && !filePath.startsWith(WEB_DIR + path.sep)) {
        res.writeHead(403, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('403 Forbidden');
        return;
    }

    fs.stat(filePath, (err, stats) => {
        if (err || !stats.isFile()) {
            sendNotFound(res);
            return;
        }

        const ext = path.extname(filePath).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';
        const isServiceWorker = path.basename(filePath) === 'sw.js';
        let cacheControl = 'public, max-age=86400, stale-while-revalidate=604800';
        if (isServiceWorker) {
            cacheControl = 'no-cache, no-store, must-revalidate';
        } else if (ext === '.html' || ext === '.txt' || ext === '.xml') {
            cacheControl = 'no-cache';
        }

        res.writeHead(200, {
            ...SECURITY_HEADERS,
            'Content-Type': contentType,
            'Cache-Control': cacheControl
        });

        const stream = fs.createReadStream(filePath);
        stream.pipe(res);
    });
});

server.listen(PORT, '127.0.0.1', () => {
    console.log(`Server running at http://localhost:${PORT}/`);
});
