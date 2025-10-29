const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  productId: {type: mongoose.Schema.Types.ObjectId, ref:'Product'},
  quantity: Number,
  priceAtPurchase: Number
}, {_id:false});

const orderSchema = new mongoose.Schema({
  userId: {type: mongoose.Schema.Types.ObjectId, ref:'User'},
  items: [orderItemSchema],
  totalAmount: Number,
  status: {type:String, enum:['PENDING_PAYMENT','PAID','SHIPPED','DELIVERED','CANCELLED'], default:'PENDING_PAYMENT'}
}, {timestamps:true});

module.exports = mongoose.model('Order', orderSchema);
