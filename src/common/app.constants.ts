export const ACCESS_TOKEN_COOKIE_MAX_AGE = 1000 * 60 * 60 * 24 * 7; // 7 days

export const AppEnvironments = {
  PRODUCTION: 'production',
  DEVELOPMENT: 'development',
  TEST: 'test',
};

export const ADMIN_ACCESS_TOKEN = 'admin_access_token';
export const ACCESS_TOKEN = 'access_token';

export const TIME_DIFF = 12;
export const TIME_DIFF_IN_HOURS = 1000 * 60 * 60;

export const NEWBORN_ASSESMENT_LIMIT = 2;

export const MEDICINE_THRESHOLD = 1500;

export enum OrderProcurementStatus {
  DRAFT = 'Draft',
  SENT_TO_VENDOR = 'Sent to Vendor',
  ACKNOWLEDGED_BY_VENDOR = 'Acknowledged by Vendor',
  IN_PREPARATION = 'In preparation',
  DISPATCHED_BY_VENDOR = 'Dispatched by Vendor',
  RECEIVED_BY_DHO = 'Received by DHO',
  GRN_GENERATED = 'GRN Generated',
  GRN_VERIFIED_APPROVED = 'GRN Verified and Approved',
}

export enum FacilityOrderStatus {
  SENT_TO_DHO = 'Sent to DHO',
  APPROVED_BY_DHO = 'Approved by DHO',
  IN_PREPARATION = 'In preparation',
  SENT_TO_FACILITY = 'Sent to Facility',
  RECEIVED_BY_FACILITY = 'Received by Facility',
}
