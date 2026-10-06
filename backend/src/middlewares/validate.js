import { z } from 'zod';
import AppError from '../utils/AppError.js';

// Schema xác thực đăng ký
export const registerSchema = z.object({
  name: z.string().min(2, 'Tên người dùng phải có ít nhất 2 ký tự'),
  email: z.string().email('Email không đúng định dạng'),
  password: z.string().min(6, 'Mật khẩu phải có tối thiểu 6 ký tự'),
  phone: z.string().optional(),
});

// Schema xác thực đăng nhập
export const loginSchema = z.object({
  email: z.string().email('Email không đúng định dạng'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu'),
});

// Middleware factory validate request body
export const validateBody = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const errorDetails = result.error.errors.map((err) => ({
      field: err.path.join('.'),
      message: err.message,
    }));
    return next(new AppError('Dữ liệu không hợp lệ', 400, errorDetails));
  }
  req.validatedBody = result.data;
  next();
};
