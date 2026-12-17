# Dhafra Souq 🌴

A simple way for Al Dhafra family businesses to keep selling to visitors after Liwa Festival is over.

Tatweer Hackathon Edition 2 – Community track (From visitors to opportunity)

Live app: https://mahesfsp.github.io/dhafra-souq/
Demo video: (coming soon)

## Why I built this

Every year a lot of people visit Liwa Festival. They taste the dates, buy honey or a basket from a local family, and go back home to Dubai or Abu Dhabi. After that, there is usually no easy way to order from the same family again. Most small sellers don't have a website, and building an online shop is too much work for them.

I wanted something very simple that a family business can set up on their phone in a couple of minutes, and that visitors can use later without installing anything.

## How it works

For the seller:
1. Open the app and tap "Create my shop".
2. Add the shop name, WhatsApp number, area and a few products with prices.
3. You get a shop link and a QR code. Print the QR poster and keep it at your stall, or share the link on WhatsApp/Instagram.

For the visitor:
1. Scan the QR code at the stall and tap "Save this shop".
2. Later, open "My shops", choose the products and tap "Order on WhatsApp".
3. A ready order message (items, total, name, delivery emirate) opens in WhatsApp and goes to the seller.

The seller gets the order in WhatsApp, which they already use every day. No fees, no commission, no account.

## Who benefits

Small family businesses and farms in Liwa, Mezaira'a, Madinat Zayed, Ghayathi, Ruwais, Mirfa and other parts of Al Dhafra. They can keep getting orders all year from people who already visited and liked their products.

## What is working now

- Create a shop (with checks for shop name, products and UAE phone numbers like 050..., +971..., 00971...)
- Shop link, QR code and a printable QR poster
- Shop page with quantity buttons and total price
- Order on WhatsApp with a pre-filled message
- "My shops" list saved on the visitor's phone
- Share shop button
- A demo shop (Umm Saeed Dates & Honey). This one is fictional, so it only shows a preview of the message instead of sending it.
- Arabic and English. One tap switches the whole app, and the order message is sent in the language the customer is using. The QR poster is printed in both languages.
- Edit my shop. The seller can change products, prices or delivery details later and get a new link and QR.
- Discover Al Dhafra shops. A map and list of family businesses across the region (Liwa, Mezaira'a, Madinat Zayed, Ghayathi, Ruwais, Mirfa, Sila, Delma), with search and filters by area and type. Visitors can open a shop or get directions to visit outside the festival season.
- Seller tools. Sellers can add opening hours, a pickup or farm location (paste a Google Maps link or tap "Use my current location") and their Instagram. They can also send a "We're back" message to past customers on WhatsApp and ask to be listed in Discover.

**Simulation note:** the 8 shops on the Discover page are fictional sample shops, placed at real Al Dhafra town locations. Their order buttons only show a preview. Real sellers are added to `shops.json` when they ask to be listed.

## Technical notes

I kept it as simple as possible so it can run for free:

- Plain HTML, CSS and JavaScript. No backend and no database.
- The shop details are compressed and stored inside the link itself (after `#shop/`), so creating a shop doesn't need a server.
- Saved shops are kept in the visitor's browser (localStorage).
- The Discover directory is a simple `shops.json` file in this repo. The map uses Leaflet with OpenStreetMap.
- QR codes use the qrcodejs library.
- Hosted on GitHub Pages.

Files:
- `index.html` – main page
- `styles.css` – design and the print layout for the QR poster
- `app.js` – all the app logic
- `shops.json` – the shops listed on the Discover page

To run it on your computer, open this folder in a terminal and run `python -m http.server 8000`, then go to http://localhost:8000

## Testing

I tested the app with real people. Details are in [TESTING.md](TESTING.md).

## What I changed after testing

| Feedback | What I did |
|---|---|
| Many Al Dhafra sellers prefer Arabic | Added an Arabic/English switch for the whole app, Arabic order messages and a bilingual QR poster |
| Sellers need to change prices or products later | Added "Edit my shop" (only shown on the phone that created the shop) and a "Shops I created" list |
| The delivery field was not clear | Changed it to "How do customers get their order?" with a short hint, and the customer field to "Deliver to (emirate)" |

Old shop links from the first version still work.

## What I plan to add next

- Product photos (needs a small image service, because photos are too big to fit inside the shop link)
- A "We're back at Liwa Festival" message that sellers can send to their old customers

## License

MIT
