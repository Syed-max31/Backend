import { Order, OrderItem, Product, Cart } from '../models/index.js';
import { orderValidation } from '../utils/validation.js';
import Stripe from 'stripe';
import sequelize from '../config/database.js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
export const createOrder = async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const { error } = orderValidation.validate(req.body);
    if (error) {
      await transaction.rollback();
      return res.status(400).json({ message: error.details[0].message });
    }

    const { items, shippingAddress, billingAddress, paymentMethod } = req.body;

    // Validate all products and stock
    let totalPrice = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findByPk(item.productId);
      
      if (!product) {
        await transaction.rollback();
        return res.status(404).json({ message: `Product ${item.productId} not found` });
      }
      
      if (product.stock < item.quantity) {
        await transaction.rollback();
        return res.status(400).json({ 
          message: `Insufficient stock for ${product.name}. Available: ${product.stock}` 
        });
      }

      totalPrice += product.price * item.quantity;
      orderItems.push({
        productId: item.productId,
        quantity: item.quantity,
        price: product.price
      });
    }

    // Create order
    const order = await Order.create({
      userId: req.user.id,
      totalPrice,
      shippingAddress,
      billingAddress: billingAddress || shippingAddress,
      paymentMethod,
      paymentStatus: 'pending',
      orderStatus: 'pending'
    }, { transaction });

    // Create order items and update stock
    for (const item of orderItems) {
      await OrderItem.create({
        orderId: order.id,
        ...item
      }, { transaction });

      // Decrease product stock
      const product = await Product.findByPk(item.productId);
      product.stock -= item.quantity;
      await product.save({ transaction });
    }

    // Clear user cart
    await Cart.destroy({
      where: { userId: req.user.id },
      transaction
    });

    await transaction.commit();

    const createdOrder = await Order.findByPk(order.id, {
      include: {
        model: OrderItem,
        as: 'items',
        include: {
          model: Product,
          as: 'product'
        }
      }
    });

    res.status(201).json(createdOrder);
  } catch (error) {
    await transaction.rollback();
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user orders
// @route   GET /api/orders
// @access  Private
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.findAll({
      where: { userId: req.user.id },
      include: {
        model: OrderItem,
        as: 'items',
        include: {
          model: Product,
          as: 'product'
        }
      },
      order: [['createdAt', 'DESC']]
    });
    
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({
      where: { id: req.params.id, userId: req.user.id },
      include: {
        model: OrderItem,
        as: 'items',
        include: {
          model: Product,
          as: 'product'
        }
      }
    });
    
    if (order) {
      res.json(order);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create Stripe payment intent
// @route   POST /api/orders/:id/payment
// @access  Private
export const createPaymentIntent = async (req, res) => {
  try {
    const order = await Order.findOne({
      where: { id: req.params.id, userId: req.user.id }
    });
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.paymentStatus === 'paid') {
      return res.status(400).json({ message: 'Order already paid' });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(order.totalPrice * 100), // Convert to cents
      currency: 'usd',
      metadata: {
        orderId: order.id.toString(),
        userId: req.user.id.toString()
      }
    });

    res.json({
      clientSecret: paymentIntent.client_secret
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update order payment status
// @route   PUT /api/orders/:id/pay
// @access  Private
export const updateOrderToPaid = async (req, res) => {
  try {
    const order = await Order.findOne({
      where: { id: req.params.id, userId: req.user.id }
    });
    
    if (order) {
      order.paymentStatus = 'paid';
      order.orderStatus = 'processing';
      order.paymentId = req.body.paymentId;
      
      await order.save();
      res.json(order);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
// @access  Private
export const cancelOrder = async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const order = await Order.findOne({
      where: { id: req.params.id, userId: req.user.id },
      include: {
        model: OrderItem,
        as: 'items'
      }
    });
    
    if (!order) {
      await transaction.rollback();
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.orderStatus === 'delivered' || order.orderStatus === 'cancelled') {
      await transaction.rollback();
      return res.status(400).json({ message: 'Cannot cancel this order' });
    }

    // Restore stock
    for (const item of order.items) {
      const product = await Product.findByPk(item.productId);
      product.stock += item.quantity;
      await product.save({ transaction });
    }

    order.orderStatus = 'cancelled';
    await order.save({ transaction });

    await transaction.commit();
    res.json(order);
  } catch (error) {
    await transaction.rollback();
    res.status(500).json({ message: error.message });
  }
};
