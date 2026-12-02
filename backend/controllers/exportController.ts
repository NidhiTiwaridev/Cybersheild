import type { Request, Response } from 'express';
import fs from 'fs';
import JSZip from 'jszip';
import path from 'path';

function addDirFiles(zip: JSZip, sourceDir: string, zipPrefix: string, excludeNames: Set<string>) {
  if (!fs.existsSync(sourceDir)) return;
  const entries = fs.readdirSync(sourceDir, { withFileTypes: true });
  for (const entry of entries) {
    if (excludeNames.has(entry.name) || entry.name.endsWith('.log') || entry.name.endsWith('.zip')) {
      continue;
    }
    const abs = path.join(sourceDir, entry.name);
    const target = zipPrefix ? `${zipPrefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      if (target.startsWith('backend/data')) continue;
      addDirFiles(zip, abs, target, excludeNames);
    } else if (entry.isFile()) {
      zip.file(target, fs.readFileSync(abs));
    }
  }
}

export const exportController = {
  async downloadSeparatedProjectZip(_req: Request, res: Response): Promise<void> {
    try {
      const rootDir = process.cwd();
      const zip = new JSZip();
      const excludes = new Set(['node_modules', 'dist', '.git', '.env', 'cybershield-db.json']);

      // 1. Package Backend MVC folder cleanly with standalone server.ts, package.json & tsconfig.json
      addDirFiles(zip, path.join(rootDir, 'backend'), 'backend', excludes);

      zip.file(
        'backend/package.json',
        JSON.stringify(
          {
            name: 'cybershield-backend',
            version: '1.0.0',
            private: true,
            type: 'module',
            scripts: {
              dev: 'tsx watch server.ts',
              start: 'tsx server.ts',
              lint: 'tsc --noEmit'
            },
            dependencies: {
              bcryptjs: '^3.0.3',
              dotenv: '^17.2.3',
              express: '^4.21.2',
              jsonwebtoken: '^9.0.3',
              jszip: '^3.10.2'
            },
            devDependencies: {
              '@types/bcryptjs': '^2.4.6',
              '@types/express': '^4.17.21',
              '@types/jsonwebtoken': '^9.0.10',
              '@types/node': '^22.14.0',
              tsx: '^4.21.0',
              typescript: '^5.8.2'
            }
          },
          null,
          2
        )
      );

      zip.file(
        'backend/tsconfig.json',
        JSON.stringify(
          {
            compilerOptions: {
              target: 'ES2022',
              module: 'NodeNext',
              moduleResolution: 'NodeNext',
              strict: true,
              esModuleInterop: true,
              skipLibCheck: true,
              allowImportingTsExtensions: true,
              noEmit: true
            },
            include: ['**/*.ts']
          },
          null,
          2
        )
      );

      zip.file(
        'backend/.env.example',
        [
          'PORT=5000',
          'FRONTEND_ORIGIN=http://localhost:5173',
          'JWT_SECRET=replace_with_a_long_random_secret_string',
          'ADMIN_EMAIL=',
          'ADMIN_PASSCODE='
        ].join('\n')
      );

      zip.file(
        'backend/server.ts',
        [
          "import 'dotenv/config';",
          "import { createBackendApp } from './app.ts';",
          '',
          'const port = Number(process.env.PORT || 5000);',
          'const app = createBackendApp({ enableCors: true });',
          '',
          'app.listen(port, () => {',
          '  console.log(`CyberShield MVC Backend running on http://localhost:${port}`);',
          '});',
          ''
        ].join('\n')
      );

      // 2. Package Frontend folder cleanly with standalone package.json, vite.config.ts (API proxy), index.html, src/
      addDirFiles(zip, path.join(rootDir, 'frontend'), 'frontend', excludes);

      // Ensure frontend/index.html is present inside separated frontend/
      const rootHtmlPath = path.join(rootDir, 'index.html');
      if (fs.existsSync(rootHtmlPath)) {
        const htmlContent = fs
          .readFileSync(rootHtmlPath, 'utf8')
          .replace('/frontend/src/main.tsx', '/src/main.tsx');
        zip.file('frontend/index.html', htmlContent);
      }

      zip.file(
        'frontend/package.json',
        JSON.stringify(
          {
            name: 'cybershield-frontend',
            version: '1.0.0',
            private: true,
            type: 'module',
            scripts: {
              dev: 'vite --port=5173',
              build: 'vite build',
              preview: 'vite preview',
              lint: 'tsc --noEmit'
            },
            dependencies: {
              '@tailwindcss/vite': '^4.3.3',
              'lucide-react': '^0.546.0',
              motion: '^12.23.24',
              react: '^19.0.1',
              'react-dom': '^19.0.1'
            },
            devDependencies: {
              '@types/react': '^19.1.0',
              '@types/react-dom': '^19.1.0',
              '@vitejs/plugin-react': '^4.5.0',
              tailwindcss: '^4.3.3',
              typescript: '^5.8.2',
              vite: '^6.3.0'
            }
          },
          null,
          2
        )
      );

      zip.file(
        'frontend/tsconfig.json',
        JSON.stringify(
          {
            compilerOptions: {
              target: 'ES2022',
              useDefineForClassFields: true,
              lib: ['ES2022', 'DOM', 'DOM.Iterable'],
              module: 'ESNext',
              skipLibCheck: true,
              moduleResolution: 'bundler',
              allowImportingTsExtensions: true,
              isolatedModules: true,
              moduleDetection: 'force',
              noEmit: true,
              jsx: 'react-jsx'
            },
            include: ['src']
          },
          null,
          2
        )
      );

      zip.file(
        'frontend/vite.config.ts',
        [
          "import tailwindcss from '@tailwindcss/vite';",
          "import react from '@vitejs/plugin-react';",
          "import { defineConfig } from 'vite';",
          '',
          'export default defineConfig({',
          '  plugins: [react(), tailwindcss()],',
          '  server: {',
          '    port: 5173,',
          '    proxy: {',
          "      '/api': {",
          "        target: 'http://localhost:5000',",
          '        changeOrigin: true',
          '      }',
          '    }',
          '  }',
          '});',
          ''
        ].join('\n')
      );

      // 3. Root README.md with exact separated folder run commands
      zip.file(
        'README.md',
        [
          '# CyberShield — Separated Frontend & MVC Backend Project',
          '',
          '## Folder Structure',
          '- `backend/` — Express.js MVC Backend (`models/`, `controllers/`, `routes/`, `services/`, `middleware/`, `types/`)',
          '- `frontend/` — React + Tailwind CSS + Framer Motion Frontend (`src/sections/`, `src/components/`, `src/pages/`, `src/context/`, `src/services/`)',
          '',
          '## Commands to Run on Your Laptop',
          '',
          '### Terminal 1 — Start Backend (Port 5000)',
          '```bash',
          'cd backend',
          'npm install',
          'cp .env.example .env',
          'npm run dev',
          '```',
          '',
          '### Terminal 2 — Start Frontend (Port 5173)',
          '```bash',
          'cd frontend',
          'npm install',
          'npm run dev',
          '```',
          '',
          'Open `http://localhost:5173` in your browser. All `/api/*` requests automatically proxy to `http://localhost:5000`.',
          ''
        ].join('\n')
      );

      const buffer = await zip.generateAsync({
        type: 'nodebuffer',
        compression: 'DEFLATE',
        compressionOptions: { level: 6 }
      });

      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename="CyberShield-Separated-Project.zip"');
      res.setHeader('Content-Length', String(buffer.length));
      res.send(buffer);
    } catch (err) {
      console.error('Separated ZIP export failed:', err);
      res.status(500).json({ error: 'Unable to package separated project archive.' });
    }
  }
};
