import express from 'express';
import {
  getCart, addCartItem, updateCartItem, removeCartItem, clearCart,
} from '../controllers/cart.controller.js';
import { authenticate } from '../middlewares/authenticate.js';

const router = express.Router();

// Tất cả cart routes yêu cầu đăng nhập
router.use(authenticate);

router.get('/', getCart);
router.post('/items', addCartItem);
router.put('/items/:itemId', updateCartItem);
router.delete('/items/:itemId', removeCartItem);
router.delete('/', clearCart);

export default router;
