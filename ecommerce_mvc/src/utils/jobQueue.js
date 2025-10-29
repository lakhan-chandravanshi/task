// Very small in-memory job queue to simulate async work (like sending email).
const Order = require('../models/Order');
const Product = require('../models/Product');

function enqueueSendEmail(job){
  console.log('ENQUEUE email job', job);
  // simulate async work
  setTimeout(()=> {
    console.log('EMAIL SENT for order', job.orderId, 'to', job.to);
  }, 2000);
}

// schedule cancel order if not paid in timeframe
function scheduleCancelOrder(orderId, ms){
  console.log('Scheduling cancel for', orderId, 'in', ms, 'ms');
  setTimeout(async ()=> {
    try {
      const order = await Order.findById(orderId);
      if(!order) return;
      if(order.status === 'PENDING_PAYMENT'){
        // release reserved stock
        for(const it of order.items){
          const prod = await Product.findById(it.productId);
          if(!prod) continue;
          prod.reservedStock = (prod.reservedStock || 0) - it.quantity;
          if(prod.reservedStock < 0) prod.reservedStock = 0;
          await prod.save();
        }
        order.status = 'CANCELLED';
        await order.save();
        console.log('Order cancelled due to payment timeout', orderId);
      }
    } catch(e){ console.error('Cancel job err', e); }
  }, ms);
}

module.exports = { enqueueSendEmail, scheduleCancelOrder };
