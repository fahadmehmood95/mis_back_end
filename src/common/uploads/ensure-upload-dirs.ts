import { existsSync, mkdirSync } from 'fs';

export function ensureUploadDirs() {
  const dirs = ['./uploads', './uploads/vendor-docs'];

  for (const dir of dirs) {
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  }
}
