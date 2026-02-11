import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { vendorDocMulterOptions } from './vendor-doc-upload';

export const VendorDocInterceptor = () =>
  FilesInterceptor('documents', 10, vendorDocMulterOptions());
