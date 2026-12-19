# Dhafra Souq 🌴

A simple way for Al Dhafra family businesses to keep selling to visitors after Liwa Festival is over.

Tatweer Hackathon Edition 2 – Community track (From visitors to opportunity)

**Try it:** https://mahesfsp.github.io/dhafra-souq/ (works on any phone browser, no install, no account)
**Demo video:** https://youtu.be/pWxb8uS9-6c

## Why I built this

Every year a lot of people visit Liwa Festival. They taste the dates, buy honey or a basket from a local family, and go back home to Dubai or Abu Dhabi. After that, there is usually no easy way to order from the same family again. Most small sellers don't have a website, and building an online shop is too much work for them.

I wanted something very simple that a family business can set up on their phone in a couple of minutes, and that visitors can use later without installing anything.

## How it works

For the seller:
1. Open the app and tap "Create my shop".
2. Add the shop name, WhatsApp number, area and a few products with prices. Opening hours, location and Instagram are optional.
3. You get a shop link and a QR code. Print the QR poster (English and Arabic) and keep it at your stall, or share the link on WhatsApp or Instagram.

For the visitor:
1. Scan the QR code at the stall and tap "Save this shop".
2. Later, open "My shops", choose the products and tap "Order on WhatsApp".
3. A ready order message (items, quantities, total, name, delivery emirate) opens in WhatsApp and goes to the seller.

Visitors can also open **Discover** to find family businesses across the whole region, not only the ones they met at the festival.

## Who benefits

- **Family businesses and small farms** in Liwa, Mezaira'a, Madinat Zayed, Ghayathi, Ruwais, Mirfa, Sila and Delma. They keep getting orders all year from people who already visited and liked their products, with no fees and no commission.
- **Visitors** from Abu Dhabi, Dubai and the rest of the UAE, who can reorder what they enjoyed without searching for a phone number.

## Why not just Instagram or a WhatsApp Business catalog?

I looked at what sellers already use:

- **Instagram** is good for showing products, but there is no cart or order total. The visitor has to find the account, send a DM and agree on everything by hand.
- **A WhatsApp Business catalog** needs the seller to set up the Business app and the customer to already have the seller's number. Customers can't find catalogs by area, and there is no printed QR poster in Arabic and English.

Dhafra Souq is built around the festival moment:

- A shop is made **at the stall in 2 minutes**, with a QR poster ready to print.
- The visitor **saves the shop** on their phone, so they can find it weeks later.
- The cart creates a **clear order message** (items, total, delivery emirate), so the seller doesn't need to ask questions back and forth.
- It works with **normal WhatsApp**, so the seller doesn't need a Business account.
- **Discover** shows shops across the whole region on one map, which helps visitors find sellers outside the festival grounds.
- Everything works in **Arabic and English**.

## Is it realistic to run?

- **Cost:** nothing for sellers or visitors. The app is hosted free on GitHub Pages, orders go through WhatsApp (also free), and the map uses OpenStreetMap. There is no server or database to pay for.
- **Who runs it:** today I run it. Adding a shop to Discover is one line in `shops.json` and takes a few minutes. Later it could be handed to a local organisation that already works with family businesses at the festival, without any change to the app.
- **Privacy:** there is no account and nothing is stored on a server. The shop details live inside the shop link, and saved shops stay on the visitor's own phone.
- **Limits I know about:** editing a shop creates a new link, so the seller needs to print a new QR. Product photos need a small image service, because photos are too big to fit inside a link.

## Testing with real people

I tested the app with real people outside my team. Details are in [TESTING.md](TESTING.md).

- A business analyst used it as a customer: he opened a shop link, chose 5 products and sent a real order (440 AED) that arrived on the seller's WhatsApp.
- A software tester went through the full flow and tried wrong inputs (empty shop name, invalid phone number).

## Changes since Milestone 3

At Milestone 3 (15 Dec) the app could create a shop, show a QR code and send a WhatsApp order. Since then, based on tester feedback:

| What changed | Why |
|---|---|
| Arabic/English switch for the whole app, Arabic order messages and a bilingual QR poster | Many Al Dhafra sellers and customers prefer Arabic |
| "Edit my shop" and a "Shops I created" list | Sellers need to change prices or products later |
| Clearer delivery wording ("How do customers get their order?", "Deliver to (emirate)") | The delivery field was confusing |
| **Discover** page with a map, search, and area and type filters | Visitors should find sellers across the whole region, not only at the festival |
| Seller tools: opening hours, pickup or farm location, Instagram | Visitors can find and visit sellers outside the festival season |
| "Tell past customers" message for sellers | Sellers can let old customers know when new stock arrives or the next festival starts |
| Phone numbers can be typed in Arabic digits, and an unfinished shop form is saved | Small fixes found while testing |

Old shop links from the first version still work.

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
- `styles.css` – design, Arabic right-to-left layout and the print layout for the QR poster
- `app.js` – all the app logic
- `shops.json` – the shops listed on the Discover page

To run it on your computer, open this folder in a terminal and run `python -m http.server 8000`, then go to http://localhost:8000

## What I plan to add next

- Product photos (needs a small image service)
- Real Al Dhafra sellers on the Discover map
- A simple count of orders, so sellers can see how many came after the festival
- Order tracking: an order number on every order, a "My orders" list for visitors, and one-tap WhatsApp updates from the seller (confirmed, shipped, delivered)

## License

MIT
