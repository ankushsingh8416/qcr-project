import jwt, { SignOptions } from 'jsonwebtoken';
import config from '../config/env';

export const generateToken = (payload: object): string => {
  const options: SignOptions = {
    expiresIn: parseInt(config.jwt.expiresIn, 10),
  };
  
  return jwt.sign(payload, config.jwt.secret, options);
};

export const verifyToken = (token: string): any => {
  try {
    return jwt.verify(token, config.jwt.secret);
  } catch (error) {
    throw new Error('Invalid token');
  }
};
