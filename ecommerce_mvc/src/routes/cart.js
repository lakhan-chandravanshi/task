const express = require('express');
const router = express.Router();
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { auth } = require('../middlewares/auth');

// Get cart
router.get('/', auth, async (req, res, next) => {
  try {
    let cart = await Cart.findOne({userId: req.user._id}).populate('items.productId');
    if(!cart) cart = {items:[]};
    res.json(cart);
  } catch(err){ next(err); }
});

// Add/update item
router.post('/items', auth, async (req, res, next) => {
  try {
    const {productId, quantity} = req.body;
    if(!productId || !quantity) return res.status(400).json({message:'productId and quantity required'});
    const product = await Product.findById(productId);
    if(!product) return res.status(404).json({message:'Product not found'});
    let cart = await Cart.findOne({userId: req.user._id});
    if(!cart){
      cart = new Cart({userId: req.user._id, items: [{productId, quantity}]});
    } else {
      const idx = cart.items.findIndex(i => i.productId.toString() === productId);
      if(idx === -1) cart.items.push({productId, quantity});
      else cart.items[idx].quantity = quantity;
    }
    await cart.save();
    res.json(cart);
  } catch(err){ next(err); }
});

// Remove item
router.delete('/items/:productId', auth, async (req, res, next) => {
  try {
    const pid = req.params.productId;
    let cart = await Cart.findOne({userId: req.user._id});
    if(!cart) return res.status(404).json({message:'Cart not found'});
    cart.items = cart.items.filter(i => i.productId.toString() !== pid);
    await cart.save();
    res.json(cart);
  } catch(err){ next(err); }
});

module.exports = router;
