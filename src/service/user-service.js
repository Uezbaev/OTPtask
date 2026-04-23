import bcrypt from 'bcryptjs';
import mailService from './mail-service.js';
import tokenService from './token-service.js';
import User from '../models/user-model.js';

const makeSafeUser = (user) => ({
  id: user._id.toString(),
  email: user.email,
  name: user.name,
  createdAt: user.createdAt,
});

const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS, 10) || 12;

const createUser = async ({ email, password, name }) => {
  const salt = await bcrypt.genSalt(saltRounds);
  const hashedPassword = await bcrypt.hash(password, salt);

  const user = new User({
    email,
    password: hashedPassword,
    name: name || email.split('@')[0],
    twoFactorEnabled: true,
  });

  await user.save();
  return user;
};

const generateTwoFactorCode = () => Math.floor(100000 + Math.random() * 900000).toString();

const generateOtpCode = () => Math.floor(100000 + Math.random() * 900000).toString();

const register = async ({ email, password, name }) => {
  if (!email || !password) {
    throw new Error('Email and password are required');
  }

  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) {
    throw new Error('User already exists');
  }

  const user = await createUser({ email, password, name });
  const tokens = tokenService.generateTokens({ id: user._id.toString(), email: user.email });
  await tokenService.saveToken(user._id.toString(), tokens.refreshToken);

  const activationLink = `${process.env.API_URL || 'http://localhost:5000'}/api/auth/activate/${user._id}`;
  await mailService.sendActivationMail(user.email, activationLink);

  return {
    user: makeSafeUser(user),
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
  };
};

const login = async ({ email, password }) => {
  if (!email || !password) {
    throw new Error('Email and password are required');
  }

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    throw new Error('Incorrect login or password');
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new Error('Incorrect login or password');
  }

  if (user.twoFactorEnabled) {
    const code = generateTwoFactorCode();
    user.twoFactorCode = code;
    user.twoFactorCodeExpires = new Date(Date.now() + 5 * 60 * 1000);
    await user.save();
    await mailService.sendTwoFactorCode(user.email, code);

    return {
      requiresTwoFactor: true,
      userId: user._id.toString(),
      message: 'Two-factor auth code sent to email',
    };
  }

  const tokens = tokenService.generateTokens({ id: user._id.toString(), email: user.email });
  await tokenService.saveToken(user._id.toString(), tokens.refreshToken);

  return {
    user: makeSafeUser(user),
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
  };
};

const verifyTwoFactor = async ({ userId, code }) => {
  if (!userId || !code) {
    throw new Error('User ID and code are required');
  }

  const user = await User.findById(userId);
  if (!user || !user.twoFactorCode) {
    throw new Error('Invalid two-factor request');
  }

  if (user.twoFactorCodeExpires < new Date()) {
    user.twoFactorCode = null;
    user.twoFactorCodeExpires = null;
    await user.save();
    throw new Error('Two-factor code expired');
  }

  if (user.twoFactorCode !== code) {
    throw new Error('Invalid two-factor code');
  }

  user.twoFactorCode = null;
  user.twoFactorCodeExpires = null;
  await user.save();

  const tokens = tokenService.generateTokens({ id: user._id.toString(), email: user.email });
  await tokenService.saveToken(user._id.toString(), tokens.refreshToken);

  return {
    user: makeSafeUser(user),
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
  };
};

const logout = async (refreshToken) => {
  if (!refreshToken) {
    throw new Error('Refresh token is required');
  }
  await tokenService.removeToken(refreshToken);
  return { message: 'Logged out' };
};

const refresh = async (refreshToken) => {
  if (!refreshToken) {
    throw new Error('Refresh token is required');
  }

  const userData = tokenService.validateRefreshToken(refreshToken);
  const tokenFromDb = await tokenService.findToken(refreshToken);
  if (!userData || !tokenFromDb) {
    throw new Error('Unauthorized');
  }

  const user = await User.findById(userData.id);
  if (!user) {
    throw new Error('Unauthorized');
  }

  const tokens = tokenService.generateTokens({ id: user._id.toString(), email: user.email });
  await tokenService.saveToken(user._id.toString(), tokens.refreshToken);

  return {
    user: makeSafeUser(user),
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
  };
};

const getAllUsers = async () => {
  const users = await User.find({}, { password: 0, twoFactorCode: 0, twoFactorCodeExpires: 0, otpCode: 0, otpCodeExpires: 0 });
  return users.map(makeSafeUser);
};

const sendOtpCode = async (email) => {
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    throw new Error('User not found');
  }

  const code = generateOtpCode();
  user.otpCode = code;
  user.otpCodeExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
  await user.save();

  await mailService.sendOtpCode(user.email, code);
  return { message: 'OTP code sent to email' };
};

const verifyOtpCode = async (email, code) => {
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user || !user.otpCode) {
    throw new Error('Invalid OTP request');
  }

  if (user.otpCodeExpires < new Date()) {
    user.otpCode = null;
    user.otpCodeExpires = null;
    await user.save();
    throw new Error('OTP code expired');
  }

  if (user.otpCode !== code) {
    throw new Error('Invalid OTP code');
  }

  user.otpCode = null;
  user.otpCodeExpires = null;
  user.isEmailVerified = true;
  await user.save();

  return { message: 'Email verified successfully' };
};

export default {
  register,
  login,
  verifyTwoFactor,
  logout,
  refresh,
  getAllUsers,
  sendOtpCode,
  verifyOtpCode,
};
