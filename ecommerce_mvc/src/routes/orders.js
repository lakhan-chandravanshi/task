const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Payment = require('../models/Payment');
const { auth } = require('../middlewares/auth');
const jobQueue = require('../utils/jobQueue');

// Checkout - create order and reserve stock (atomic)
router.post('/checkout', auth, async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const cart = await Cart.findOne({userId: req.user._id}).session(session);
    if(!cart || cart.items.length===0) {
      await session.abortTransaction();
      return res.status(400).json({message:'Cart empty'});
    }
    // Build order items and check stock
    const items = [];
    let total = 0;
    for(const ci of cart.items){
      const prod = await Product.findById(ci.productId).session(session);
      if(!prod) throw {status:400, message:'Product not found: '+ci.productId};
      const available = prod.stock - (prod.reservedStock || 0);
      if(available < ci.quantity) throw {status:400, message:`Not enough stock for ${prod.name}`};
      // reserve
      prod.reservedStock = (prod.reservedStock || 0) + ci.quantity;
      await prod.save({session});
      items.push({productId: prod._id, quantity: ci.quantity, priceAtPurchase: prod.price});
      total += prod.price * ci.quantity;
    }
    const order = new Order({userId: req.user._id, items, totalAmount: total, status:'PENDING_PAYMENT'});
    await order.save({session});
    // Optionally clear cart
    cart.items = [];
    await cart.save({session});
    await session.commitTransaction();
    session.endSession();
    // Set a timed job to cancel if not paid in 15 minutes (for demo use 1 minute)
    jobQueue.scheduleCancelOrder(order._id, 15*60*1000);
    res.json({orderId: order._id, status: order.status});
  } catch(err){
    await session.abortTransaction();
    session.endSession();
    next(err);
  }
});

// Mock payment - finalize
router.post('/:id/pay', auth, async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const order = await Order.findById(req.params.id).session(session);
    if(!order) throw {status:404, message:'Order not found'};
    if(order.userId.toString() !== req.user._id.toString()) throw {status:403, message:'Forbidden'};
    if(order.status !== 'PENDING_PAYMENT') throw {status:400, message:'Order not pending payment'};
    // For each item, decrement stock and clear reservedStock
    for(const it of order.items){
      const prod = await Product.findById(it.productId).session(session);
      if(!prod) throw {status:400, message:'Product missing'};
      prod.reservedStock = (prod.reservedStock || 0) - it.quantity;
      prod.stock = prod.stock - it.quantity;
      if(prod.reservedStock < 0) prod.reservedStock = 0;
      if(prod.stock < 0) throw {status:400, message:'Insufficient stock during payment finalization'};
      await prod.save({session});
    }
    order.status = 'PAID';
    await order.save({session});
    const payment = new Payment({orderId: order._id, transactionId: 'MOCK_'+Date.now(), amount: order.totalAmount, status: 'SUCCESS'});
    await payment.save({session});
    await session.commitTransaction();
    session.endSession();
    // dispatch async email job
    jobQueue.enqueueSendEmail({to: req.user.email, orderId: order._id});
    res.json({message:'Payment success', orderId: order._id});
  } catch(err){
    await session.abortTransaction();
    session.endSession();
    next(err);
  }
});

router.get('/', auth, async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page||1));
    const limit = Math.min(50, parseInt(req.query.limit||10));
    const total = await Order.countDocuments({userId: req.user._id});
    const items = await Order.find({userId: req.user._id}).skip((page-1)*limit).limit(limit).sort({createdAt:-1});
    res.json({page, limit, total, items});
  } catch(err){ next(err); }
});

router.get('/:id', auth, async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('items.productId');
    if(!order) return res.status(404).json({message:'Not found'});
    if(order.userId.toString() !== req.user._id.toString()) return res.status(403).json({message:'Forbidden'});
    res.json(order);
  } catch(err){ next(err); }
});

module.exports = router;
