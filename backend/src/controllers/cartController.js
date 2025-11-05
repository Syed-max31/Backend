import { Cart, Product } from '../models/index.js';

// @desc    Get user cart
// @route   GET /api/cart
// @access  Private
export const getCart = async (req, res) => {
  try {
    const cartItems = await Cart.findAll({
      where: { userId: req.user.id },
      include: {
        model: Product,
        as: 'product'
      }
    });
    
    res.json(cartItems);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add to cart
// @route   POST /api/cart
// @access  Private
export const addToCart = async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    
    // Check if product exists
    const product = await Product.findByPk(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    
    // Check stock
    if (product.stock < quantity) {
      return res.status(400).json({ message: 'Insufficient stock' });
    }
    
    // Check if item already in cart
    const existingItem = await Cart.findOne({
      where: { userId: req.user.id, productId }
    });
    
    if (existingItem) {
      existingItem.quantity += quantity;
      await existingItem.save();
      
      const updatedItem = await Cart.findByPk(existingItem.id, {
        include: { model: Product, as: 'product' }
      });
      
      return res.json(updatedItem);
    }
    
    // Add new item
    const cartItem = await Cart.create({
      userId: req.user.id,
      productId,
      quantity
    });
    
    const newItem = await Cart.findByPk(cartItem.id, {
      include: { model: Product, as: 'product' }
    });
    
    res.status(201).json(newItem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update cart item quantity
// @route   PUT /api/cart/:id
// @access  Private
export const updateCartItem = async (req, res) => {
  try {
    const { quantity } = req.body;
    
    const cartItem = await Cart.findOne({
      where: { id: req.params.id, userId: req.user.id }
    });
    
    if (!cartItem) {
      return res.status(404).json({ message: 'Cart item not found' });
    }
    
    // Check stock
    const product = await Product.findByPk(cartItem.productId);
    if (product.stock < quantity) {
      return res.status(400).json({ message: 'Insufficient stock' });
    }
    
    cartItem.quantity = quantity;
    await cartItem.save();
    
    const updatedItem = await Cart.findByPk(cartItem.id, {
      include: { model: Product, as: 'product' }
    });
    
    res.json(updatedItem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Remove cart item
// @route   DELETE /api/cart/:id
// @access  Private
export const removeCartItem = async (req, res) => {
  try {
    const cartItem = await Cart.findOne({
      where: { id: req.params.id, userId: req.user.id }
    });
    
    if (!cartItem) {
      return res.status(404).json({ message: 'Cart item not found' });
    }
    
    await cartItem.destroy();
    res.json({ message: 'Item removed from cart' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Clear cart
// @route   DELETE /api/cart
// @access  Private
export const clearCart = async (req, res) => {
  try {
    await Cart.destroy({
      where: { userId: req.user.id }
    });
    
    res.json({ message: 'Cart cleared' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
