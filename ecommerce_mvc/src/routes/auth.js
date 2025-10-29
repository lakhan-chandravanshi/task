const express = require('express');
const jwt = require('jsonwebtoken');
const router = express.Router();
const User = require('../models/User');
const { register: regSchema, login: loginSchema } = require('../validators/auth');

const JWT_SECRET = process.env.JWT_SECRET || 'please_change_me';

router.post('/register', async (req, res, next) => {
  try {
    const {error, value} = regSchema.validate(req.body);
    if(error) return res.status(400).json({message:error.message});
    const exists = await User.findOne({email: value.email});
    if(exists) return res.status(400).json({message:'Email already exists'});
    const user = new User(value);
    await user.save();
    res.json({message:'Registered'});
  } catch(err){ next(err); }
});

router.post('/login', async (req, res, next) => {
  try {
    const {error, value} = loginSchema.validate(req.body);
    if(error) return res.status(400).json({message:error.message});
    const user = await User.findOne({email: value.email});
    if(!user) return res.status(400).json({message:'Invalid credentials'});
    const ok = await user.comparePassword(value.password);
    if(!ok) return res.status(400).json({message:'Invalid credentials'});
    const token = jwt.sign({id:user._id, role:user.role}, JWT_SECRET, {expiresIn:'7d'});
    res.json({token});
  } catch(err){ next(err); }
});

module.exports = router;
