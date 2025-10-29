const jwt = require('jsonwebtoken');
const User = require('../models/User');
const JWT_SECRET = process.env.JWT_SECRET || 'please_change_me';

async function auth(req, res, next){
  const h = req.headers.authorization;
  if(!h || !h.startsWith('Bearer ')) return res.status(401).json({message:'Unauthorized'});
  const token = h.split(' ')[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(payload.id);
    if(!user) return res.status(401).json({message:'Unauthorized'});
    req.user = user;
    next();
  } catch(e){
    return res.status(401).json({message:'Invalid token'});
  }
}

function adminOnly(req, res, next){
  if(!req.user) return res.status(401).json({message:'Unauthorized'});
  if(req.user.role !== 'ADMIN') return res.status(403).json({message:'Forbidden - admin only'});
  next();
}

module.exports = { auth, adminOnly };
