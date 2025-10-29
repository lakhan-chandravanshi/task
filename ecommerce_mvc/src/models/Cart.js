const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  productId: {type: mongoose.Schema.Types.ObjectId, ref:'Product'},
  quantity: {type:Number, required:true, min:1}
}, {_id:false});

const cartSchema = new mongoose.Schema({
  userId: {type: mongoose.Schema.Types.ObjectId, ref:'User', unique:true},
  items: [itemSchema]
}, {timestamps:true});

module.exports = mongoose.model('Cart', cartSchema);
