const Razorpay = require('razorpay');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

exports.createRazorpayOrder = async (req, res) => {
  const { amount, eventId } = req.body;
  try {
    const order = await razorpay.orders.create({
      amount: amount,      // in paise
      currency: 'INR',
      receipt: `receipt_${eventId}`.slice(0, 40), // max 40 chars
    });
    res.json({ order });
  } catch (err) {
    console.error('Razorpay order creation failed:', err);
    res.status(500).json({ error: 'Order creation failed' });
  }
};
