# Crumb & Cocoa

Website for Crumb & Cocoa, a home bakery in Mangaluru. Plain HTML, CSS and JavaScript — no build step. Open `index.html` through any static server (e.g. `python3 -m http.server`) or deploy the folder as-is.

## Before going live

Edit **`js/config.js`** — the WhatsApp number, phone, email, Instagram handle and FSSAI number all live there. Empty values are hidden on the site.

The testimonials in `js/data.js` came from the design mock-up; replace them with real customer reviews.

## Pages

| Page | File |
| --- | --- |
| Home | `index.html` |
| Menu | `menu.html` (supports `?cat=cakes`, `cupcakes`, …) |
| Custom cake order | `custom-cake.html` (supports `?design=Name`) |
| Cart | `cart.html` |
| Checkout | `checkout.html` |
| Order placed | `order-confirmed.html` |
| Gallery | `gallery.html` (supports `?occasion=birthday`, …) |
| Contact & FAQ | `contact.html` |
| Policies | `policies.html` |

## How ordering works

The cart is kept in the visitor's browser. Placing an order (or sending a custom-cake request) opens WhatsApp with the full order pre-filled; the bakery confirms the slot there and sends a payment link. There is no payment gateway or server yet.

## Code

- `css/site.css` — all styles; colour tokens at the top
- `js/data.js` — products, prices, delivery areas and fees, slots, gallery
- `js/site.js` — shared header/footer, cart store, WhatsApp links
- `js/forms.js`, `js/order.js` — form helpers and order totals/message
- `js/custom-cake.js`, `js/cart.js`, `js/checkout.js` — page logic

## Design source

`design/` holds the original SketchXFlow export (`board.html`, `scene.json`) for reference. The admin screens in it are not built yet — they need a backend and login.
