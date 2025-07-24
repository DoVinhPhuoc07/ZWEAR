const express = require('express');
const paymentRoutes = express.Router();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// Tạo session thanh toán Stripe
paymentRoutes.post('/create-checkout-session', async (req, res) => {
  try {
    const { items, successUrl, cancelUrl } = req.body;

    // items: [{ name, amount, quantity }]
    const line_items = items.map(item => ({
      price_data: {
        currency: 'vnd',
        product_data: { name: item.name },
        unit_amount: Math.round(item.amount), 
      },
      quantity: item.quantity,
    }));

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items,
      mode: 'payment',
      success_url: successUrl,
      cancel_url: cancelUrl,
    });

    res.json({ url: session.url });
  } catch (error) {
    console.error("Stripe error:", error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = paymentRoutes;
