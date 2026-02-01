import { FileInterceptor } from '@nestjs/platform-express';
import { vendorDocMulterOptions } from './vendor-doc-upload';

export const VendorDocInterceptor = () =>
  FileInterceptor('document', vendorDocMulterOptions());
