// Wrapper giúp loại bỏ try-catch lặp lại trong mọi async route handler
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export default asyncHandler;
