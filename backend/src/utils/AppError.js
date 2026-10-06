// Custom Error Class cho toàn bộ ứng dụng
class AppError extends Error {
  constructor(message, statusCode, errors = []) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true; // Lỗi có thể dự đoán được (không phải bug)
    Error.captureStackTrace(this, this.constructor);
  }
}

export default AppError;
