import { BadRequestException } from '@nestjs/common';
import { diskStorage } from 'multer';
import { extname } from 'path';
import type { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';

function safeFilename(originalName: string) {
  const extension = extname(originalName).toLowerCase() || '.dat';

  const cleanBase = originalName
    .replace(extname(originalName), '')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 80);

  return `${Date.now()}-${Math.random().toString(16).slice(2)}-${cleanBase}${extension}`;
}

export function vendorDocMulterOptions(): MulterOptions {
  return {
    storage: diskStorage({
      destination: './uploads/vendor-docs',
      filename: (_req, file, cb) => cb(null, safeFilename(file.originalname)),
    }),
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
    fileFilter: (_req, file, cb) => {
      const allowed = [
        'application/pdf',
        'image/jpeg',
        'image/png',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      ];

      if (!allowed.includes(file.mimetype)) {
        return cb(new BadRequestException('Unsupported file type'), false);
      }

      cb(null, true);
    },
  };
}
