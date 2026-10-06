import asyncHandler from '../utils/asyncHandler.js';
import {
  registerService,
  loginService,
  refreshTokenService,
  logoutService,
} from '../services/auth.service.js';

const setRefreshTokenCookie = (res, token) => {
  res.cookie('refreshToken', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 ngày
  });
};

export const register = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await registerService(req.validatedBody);
  setRefreshTokenCookie(res, refreshToken);

  res.status(201).json({
    success: true,
    message: 'Đăng ký tài khoản thành công',
    data: {
      user,
      accessToken,
    },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await loginService(req.validatedBody);
  setRefreshTokenCookie(res, refreshToken);

  res.status(200).json({
    success: true,
    message: 'Đăng nhập thành công',
    data: {
      user,
      accessToken,
    },
  });
});

export const refreshToken = asyncHandler(async (req, res) => {
  const token = req.cookies.refreshToken || req.body.refreshToken;
  const { user, accessToken, refreshToken: newRefreshToken } = await refreshTokenService(token);

  setRefreshTokenCookie(res, newRefreshToken);

  res.status(200).json({
    success: true,
    message: 'Làm mới token thành công',
    data: {
      user,
      accessToken,
    },
  });
});

export const logout = asyncHandler(async (req, res) => {
  const token = req.cookies.refreshToken || req.body.refreshToken;
  await logoutService(token);

  res.clearCookie('refreshToken', {
    httpOnly: true,
    sameSite: 'strict',
  });

  res.status(200).json({
    success: true,
    message: 'Đăng xuất thành công',
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      user: req.user,
    },
  });
});
