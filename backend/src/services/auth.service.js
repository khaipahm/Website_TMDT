import bcrypt from 'bcryptjs';
import prisma from '../config/db.js';
import AppError from '../utils/AppError.js';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from '../utils/token.js';

export const registerService = async ({ name, email, password, phone }) => {
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    throw new AppError('Email này đã được sử dụng trên hệ thống', 400);
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const newUser = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      phone,
      cart: {
        create: {},
      },
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      phone: true,
      createdAt: true,
    },
  });

  const accessToken = generateAccessToken(newUser);
  const refreshToken = generateRefreshToken(newUser);

  // Lưu refresh token vào DB
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  await prisma.refreshToken.create({
    data: {
      token: refreshToken,
      userId: newUser.id,
      expiresAt,
    },
  });

  return { user: newUser, accessToken, refreshToken };
};

export const loginService = async ({ email, password }) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new AppError('Email hoặc mật khẩu không chính xác', 401);
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    throw new AppError('Email hoặc mật khẩu không chính xác', 401);
  }

  const safeUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    createdAt: user.createdAt,
  };

  const accessToken = generateAccessToken(safeUser);
  const refreshToken = generateRefreshToken(safeUser);

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  await prisma.refreshToken.create({
    data: {
      token: refreshToken,
      userId: user.id,
      expiresAt,
    },
  });

  return { user: safeUser, accessToken, refreshToken };
};

export const refreshTokenService = async (oldRefreshToken) => {
  if (!oldRefreshToken) {
    throw new AppError('Không tìm thấy Refresh Token', 401);
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(oldRefreshToken);
  } catch (error) {
    throw new AppError('Refresh Token không hợp lệ hoặc đã hết hạn', 401);
  }

  const tokenInDb = await prisma.refreshToken.findUnique({
    where: { token: oldRefreshToken },
  });

  if (!tokenInDb || tokenInDb.expiresAt < new Date()) {
    if (tokenInDb) {
      await prisma.refreshToken.delete({ where: { id: tokenInDb.id } });
    }
    throw new AppError('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại', 401);
  }

  const user = await prisma.user.findUnique({
    where: { id: decoded.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      phone: true,
      createdAt: true,
    },
  });

  if (!user) {
    throw new AppError('Người dùng không còn tồn tại', 401);
  }

  // Cấp access token mới và xoay vòng refresh token (Token Rotation)
  const newAccessToken = generateAccessToken(user);
  const newRefreshToken = generateRefreshToken(user);

  await prisma.refreshToken.delete({ where: { id: tokenInDb.id } });

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  await prisma.refreshToken.create({
    data: {
      token: newRefreshToken,
      userId: user.id,
      expiresAt,
    },
  });

  return { user, accessToken: newAccessToken, refreshToken: newRefreshToken };
};

export const logoutService = async (refreshToken) => {
  if (refreshToken) {
    await prisma.refreshToken.deleteMany({
      where: { token: refreshToken },
    });
  }
};
