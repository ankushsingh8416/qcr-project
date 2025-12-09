import { randomBytes } from 'crypto';
import config from '../config/env';

export const generateQRToken = (): string => {
  return randomBytes(32).toString('hex');
};

export const getQRTokenExpiry = (): Date => {
  const expiry = new Date();
  expiry.setMinutes(expiry.getMinutes() + config.qrTokenExpiryMinutes);
  return expiry;
};
