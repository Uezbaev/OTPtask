import jwt from 'jsonwebtoken';
import Token from '../models/token-model.js';

const accessSecret = process.env.JWT_ACCESS_SECRET || 'access-secret';
const refreshSecret = process.env.JWT_REFRESH_SECRET || 'refresh-secret';

const generateTokens = (payload) => ({
  accessToken: jwt.sign(payload, accessSecret, { expiresIn: '15m' }),
  refreshToken: jwt.sign(payload, refreshSecret, { expiresIn: '30d' }),
});

const saveToken = async (userId, refreshToken) => {
  const existingToken = await Token.findOne({ userId });
  if (existingToken) {
    existingToken.refreshToken = refreshToken;
    existingToken.expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
    await existingToken.save();
    return existingToken;
  }

  const tokenData = new Token({
    userId,
    refreshToken,
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
  });
  await tokenData.save();
  return tokenData;
};

const removeToken = async (refreshToken) => {
  await Token.findOneAndDelete({ refreshToken });
};

const findToken = async (refreshToken) => {
  return await Token.findOne({ refreshToken });
};

const validateAccessToken = (token) => {
  try {
    return jwt.verify(token, accessSecret);
  } catch {
    return null;
  }
};

const validateRefreshToken = (token) => {
  try {
    return jwt.verify(token, refreshSecret);
  } catch {
    return null;
  }
};

export default {
  generateTokens,
  saveToken,
  removeToken,
  findToken,
  validateAccessToken,
  validateRefreshToken,
};
