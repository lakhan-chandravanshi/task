const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  orderId: {type: mongoose.Schema.Types.ObjectId, ref:'Order'},
  transactionId: String,
  amount: Number,
  status: {type:String, enum:['SUCCESS','FAILED']}
}, {timestamps:true});

module.exports = mongoose.model('Payment', paymentSchema);
