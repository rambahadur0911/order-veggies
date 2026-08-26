# Razorpay Disabled

Razorpay and all online payment gateway code have been removed from this version.

You do not need Razorpay API keys to run the project.

Run:

```bash
npm install
node app.js
```

When a customer places an order, the application calculates the amount from price-per-kg × quantity and creates the order directly. No payment gateway is opened.
