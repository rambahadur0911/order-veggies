# veggie Store Conversion

This project is converted from the original hotel/Airbnb-style application into a single-seller veggie Store.

## Main changes

- One fixed seller/host account controlled by `HOST_EMAIL` and `HOST_PASSWORD`.
- New customer signup never asks for a role; every signup is automatically `guest`.
- Any old host accounts other than the configured seller are converted to guests at startup.
- Seller/host routes are accessible only to the configured seller email.
- veggie/property terminology is replaced in the UI with veggie/product terminology.
- `houseName` -> `veggieName`.
- `price` / price per night -> `pricePerKg` / price per kg.
- Location is completely removed from the veggie product form, product cards, details, orders and emails.
- Guest count is removed.
- Check-in and check-out dates are removed.
- Customer ordering now asks for quantity in kilograms.
- Total amount is calculated as `price per kg × quantity in kg`.
- Customer order history now shows veggie, quantity, amount, customer and delivery details.
- Seller dashboard includes Manage veggies, Add veggie and Customer Orders.
- New Customer Care page is available from the navbar and shows the seller details configured in `.env`.
- Branding/navbar/veggie page copy is changed from Airbnb/hotel language to a veggie-Store/seller website.
- Order confirmation emails are rewritten for veggie orders.

## Environment

Do not commit your real `.env` file. Copy `.env.example` to `.env` and fill in your real values, especially:

- `HOST_EMAIL`
- `HOST_PASSWORD`
- `HOST_PHONE`
- `HOST_ADDRESS`
- `MONGODB_URI`
- email credentials

The server creates or synchronizes the fixed seller account when it connects to MongoDB.

## Run

```bash
npm install
npm start
```

Then open `http://localhost:3004`.
