import express from 'express';
import {
  createOrder,
  getMyOrders,
  getOrderById,
  createPaymentIntent,
  updateOrderToPaid,
  cancelOrder
} from '../controllers/orderController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/').post(protect, createOrder).get(protect, getMyOrders);
router.route('/:id').get(protect, getOrderById);
router.post('/:id/payment', protect, createPaymentIntent);
router.put('/:id/pay', protect, updateOrderToPaid);
router.put('/:id/cancel', protect, cancelOrder);

export default router;
