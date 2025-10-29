const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const { auth, adminOnly } = require('../middlewares/auth');
const { create } = require('../validators/product');

// Create product (admin)
router.post('/', auth, adminOnly, async (req, res, next) => {
  try {
    const {error, value} = create.validate(req.body);
    if(error) return res.status(400).json({message:error.message});
    const p = new Product(value);
    await p.save();
    res.json(p);
  } catch(err){ next(err); }
});

// Update
router.put('/:id', auth, adminOnly, async (req, res, next) => {
  try {
    const p = await Product.findByIdAndUpdate(req.params.id, req.body, {new:true});
    if(!p) return res.status(404).json({message:'Not found'});
    res.json(p);
  } catch(err){ next(err); }
});

// Delete
router.delete('/:id', auth, adminOnly, async (req, res, next) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({message:'deleted'});
  } catch(err){ next(err); }
});

// List with pagination, sorting, filtering by name
router.get('/', async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page||1));
    const limit = Math.min(100, parseInt(req.query.limit||10));
    const sortBy = req.query.sortBy === 'price' ? 'price' : 'name';
    const sortDir = req.query.sortDir === 'desc' ? -1 : 1;
    const filter = {};
    if(req.query.name) filter.name = new RegExp(req.query.name, 'i');
    const total = await Product.countDocuments(filter);
    const items = await Product.find(filter).sort({[sortBy]: sortDir}).skip((page-1)*limit).limit(limit);
    res.json({page, limit, total, items});
  } catch(err){ next(err); }
});

module.exports = router;
