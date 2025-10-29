const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const { auth, adminOnly } = require('../middlewares/auth');

// Admin list orders with filter by status
router.get('/orders', auth, adminOnly, async (req, res, next) => {
  try {
    const filter = {};
    if(req.query.status) filter.status = req.query.status;
    const page = Math.max(1, parseInt(req.query.page||1));
    const limit = Math.min(100, parseInt(req.query.limit||10));
    const total = await Order.countDocuments(filter);
    const items = await Order.find(filter).skip((page-1)*limit).limit(limit).sort({createdAt:-1});
    res.json({page, limit, total, items});
  } catch(err){ next(err); }
});

// Update status (SHIP/DELIVER)
router.patch('/orders/:id/status', auth, adminOnly, async (req, res, next) => {
  try {
    const {status} = req.body;
    if(!['SHIPPED','DELIVERED','CANCELLED'].includes(status)) return res.status(400).json({message:'Invalid status'});
    const order = await Order.findByIdAndUpdate(req.params.id, {status}, {new:true});
    if(!order) return res.status(404).json({message:'Not found'});
    res.json(order);
  } catch(err){ next(err); }
});

module.exports = router;
