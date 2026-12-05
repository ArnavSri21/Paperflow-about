import fs from 'fs';
import { Readable } from 'stream';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const HOST = '0.0.0.0';

const ODD_EVEN_CRICKET_APK_URL =
  'https://raw.githubusercontent.com/ArnavSri21/Paperflow-about/main/app-release.apk';

// Serve Odd-Even Cricket APK with proper Android package-archive MIME type & download header
app.get('/app-release.apk', async (req, res) => {
  const localPath = path.join(__dirname, 'app-release.apk');
  res.setHeader('Content-Type', 'application/vnd.android.package-archive');
  res.setHeader('Content-Disposition', 'attachment; filename="Odd-Even-Cricket.apk"');
  if (fs.existsSync(localPath)) {
    return res.sendFile(localPath);
  }
  try {
    const upstream = await fetch(ODD_EVEN_CRICKET_APK_URL);
    if (!upstream.ok || !upstream.body) {
      return res.redirect(302, ODD_EVEN_CRICKET_APK_URL);
    }
    const len = upstream.headers.get('content-length');
    if (len) res.setHeader('Content-Length', len);
    Readable.fromWeb(upstream.body).pipe(res);
  } catch (err) {
    res.redirect(302, ODD_EVEN_CRICKET_APK_URL);
  }
});

// Serve static files from the root directory
app.use(express.static(__dirname, {
  setHeaders(res, filePath) {
    if (filePath.endsWith('.html')) {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    }
  }
}));

// Route handlers for entry points
app.get('/', (req, res) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/about', (req, res) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.sendFile(path.join(__dirname, 'about.html'));
});

// Fallback for any other route
app.use((req, res) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Server running on http://${HOST}:${PORT}`);
});
