require('dotenv').config();
const express = require('express');
const cors = require('cors');
const paypal = require('@paypal/checkout-server-sdk');

const app = express();
app.use(cors());
app.use(express.json());

// 🔐 PayPal Environment
const environment = new paypal.core.LiveEnvironment(
  process.env.PAYPAL_CLIENT_ID,
  process.env.PAYPAL_CLIENT_SECRET
);

const client = new paypal.core.PayPalHttpClient(environment);

// 🟢 Create Order (Universal)
app.post('/api/create-order', async (req, res) => {
  try {
    const { amount, currency = "USD", description = "Payment" } = req.body;

    const request = new paypal.orders.OrdersCreateRequest();
    request.requestBody({
      intent: "CAPTURE",
      purchase_units: [
        {
          description: description,
          amount: {
            currency_code: currency,
            value: amount
          }
        }
      ]
    });

    const order = await client.execute(request);

    res.json({
      id: order.result.id
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 🔵 Capture Payment
app.post('/api/capture-order/:orderID', async (req, res) => {
  try {
    const request = new paypal.orders.OrdersCaptureRequest(req.params.orderID);
    request.requestBody({});

    const capture = await client.execute(request);

    res.json({
      status: capture.result.status,
      details: capture.result
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 🟡 Health Check
app.get('/', (req, res) => {
  res.send("🚀 PayPal Universal Server Running");
});

// 🚀 Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});