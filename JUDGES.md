# Dhafra Souq – notes for the judges

Tatweer Hackathon Edition 2 · Track 2: Community · solo entry (Maheswari Marimuthu)

| | |
|---|---|
| **Live app** | https://mahesfsp.github.io/dhafra-souq/ (open on a phone, no install, no account) |
| **Demo video** | https://youtu.be/pWxb8uS9-6c |
| **Repository** | https://github.com/mahesfsp/dhafra-souq |
| **Testing evidence** | [TESTING.md](TESTING.md) |

## 1. Try it in 3 minutes

1. Open the live app and tap **See a demo shop**. Add 2 products, enter a name and tap **Order on WhatsApp**. The demo shop is fictional, so it shows the order message instead of sending it.
2. Tap **For sellers**. Create a shop with **your own WhatsApp number** and one product, then tap **Create my shop link & QR**.
3. Open the shop link (or scan the QR with a phone). Add products and tap **Order on WhatsApp**. WhatsApp opens with the order addressed to the number you entered, ready to send.
4. Tap **Save this shop**, then open **My shops**: the shop is listed there. As the seller on this device, you also see **Edit my shop** and **Seller tools**.
5. Tap **عربي** (top right). The whole app switches to Arabic, right to left.
6. Tap **Discover** to see the map of Al Dhafra shops, with search and filters.

## 2. Screenshots

| Home | Create a shop | Shop page | Order message | Arabic |
|---|---|---|---|---|
| ![Home](docs/screenshots/1-home.png) | ![Create a shop](docs/screenshots/2-create-shop.png) | ![Shop page](docs/screenshots/3-shop-page.png) | ![Order message](docs/screenshots/4-order-message.png) | ![Arabic](docs/screenshots/5-arabic.png) |

A real order from testing (440 AED, 5 items) arrived on the seller's WhatsApp on 14 Dec 2026. See [TESTING.md](TESTING.md).

## 3. How the data flows

There is no server and no database. The shop lives **inside its own link**.

```mermaid
flowchart LR
    S["Seller fills the shop form"] --> E["JSON → deflate-raw compression → base64url"]
    E --> L["Shop link: …/dhafra-souq/#shop/CODE"]
    L --> Q["QR code + printable poster"]
    Q --> V["Visitor scans the QR"]
    L --> V
    V --> D["Browser decodes the link → shop page"]
    D --> SV["Save this shop → localStorage on the visitor's phone"]
    D --> C["Cart → order message"]
    C --> W["wa.me/SELLER-NUMBER?text=ORDER"]
    W --> SW["Seller's own WhatsApp"]
    J["shops.json in this repo"] --> M["Discover page: map + list"]
    M --> D
```

### How the data is structured

A shop is a small JSON object with short keys, so the link (and the QR code) stays small:

```jsonc
{
  "n": "Liwa Oasis Dates",          // shop name
  "o": "Bin Saeed family",          // owner (optional)
  "w": "971500000000",              // WhatsApp number, normalised to international format
  "a": "Liwa",                      // area in Al Dhafra
  "s": "Fresh dates from Liwa…",    // story (optional, max 280 chars)
  "d": "Courier to all emirates…",  // delivery (optional)
  "h": "Daily 4–10 pm",             // opening hours (optional)
  "m": "23.12,53.62",               // location: coordinates or a Google Maps link (optional)
  "i": "liwaoasisdates",            // Instagram handle (optional)
  "p": [["Khalas dates", "70", "1 kg box", "🌴"]]   // products: name, price (AED), unit, icon (max 8)
}
```

A typical shop link is about **200–400 characters**, which is small enough for a QR code that a phone scans easily.

On the visitor's phone, `localStorage` keeps:
- `dhafrasouq.saved.v1`: shops the visitor saved or ordered from
- `dhafrasouq.mine.v1`: shops created on this device (shows Edit and Seller tools)
- `dhafrasouq.draft.v1`: an unfinished shop form
- `dhafrasouq.lang`: Arabic or English

The Discover directory is [`shops.json`](shops.json): a list of `{ code, n, ar, a, cat, sample }`, where `code` is the same link code a seller gets.

## 4. Technical notes

- **Stack:** plain HTML, CSS and JavaScript (ES2020). No framework and no build step. Hosted on GitHub Pages.
- **Libraries (CDN):** [qrcodejs](https://github.com/davidshimjs/qrcodejs) for QR codes, [Leaflet](https://leafletjs.com/) with OpenStreetMap tiles for the Discover map.
- **Browser APIs:** `CompressionStream` / `DecompressionStream`, `localStorage`, `navigator.share`, `navigator.geolocation`, `navigator.clipboard`.

| File | What it does |
|---|---|
| `index.html` | Page shell, header and loading of scripts |
| `styles.css` | Mobile-first design, Arabic right-to-left layout, print layout for the QR poster |
| `app.js` | All logic: router, translations, shop builder, link encoding, shop page, WhatsApp order, saved shops, seller tools, Discover map |
| `shops.json` | Shops listed on the Discover page |

**Where to look in `app.js`:**

| Feature | Code |
|---|---|
| Shop → link encoding and decoding | [`encodeShop` / `decodeShop`, lines 470–484](app.js#L470-L484) |
| Input cleaning and validation of a shop | [`cleanShop`, lines 486–508](app.js#L486-L508) |
| UAE phone number normalisation (incl. Arabic digits) | [`normalizePhone`, lines 437–444](app.js#L437-L444) |
| Location and Instagram validation | [lines 510–535](app.js#L510-L535) |
| Saved shops and "my shops" (localStorage) | [lines 537–556](app.js#L537-L556) |
| Shop form, edit mode and validation | [`renderBuilder`, lines 608–735](app.js#L608-L735) |
| Seller tools ("Tell past customers", "List my shop") | [lines 786–830](app.js#L786-L830) |
| WhatsApp order message | [`buildOrderMessage`, lines 832–852](app.js#L832-L852) |
| Shop page, cart and order | [`renderShop`, lines 854–960](app.js#L854-L960) |
| Discover map and filters | [`renderDiscover`, lines 1060–1144](app.js#L1060-L1144) |
| Arabic / English text | [`STR`, from line 67](app.js#L67) |

**Run it locally:**

```bash
git clone https://github.com/mahesfsp/dhafra-souq.git
cd dhafra-souq
python -m http.server 8000
# open http://localhost:8000
```

It must be served over http(s) (not opened as a file), because the Discover page loads `shops.json` with `fetch`.

## 5. What is new

- **The shop is the link.** Shop data is compressed into the URL fragment (`#shop/…`), so a seller gets a working shop in 2 minutes with no account, no server and no cost. Because it's in the fragment, the shop data is never sent to any server, not even GitHub's. See [`encodeShop`](app.js#L470-L476).
- **Built for the festival moment.** The QR poster is printed in Arabic and English for the stall. The visitor saves the shop with one tap and finds it weeks later in **My shops**.
- **Structured orders through normal WhatsApp.** The cart turns into a clear order message (items, quantities, total, name, delivery emirate) with no WhatsApp Business account needed. See [`buildOrderMessage`](app.js#L832-L852).
- **Region-wide discovery.** The Discover map shows sellers across Al Dhafra (Liwa, Mezaira'a, Madinat Zayed, Ghayathi, Ruwais, Mirfa, Sila, Delma), not only at the festival grounds.
- **Seller-only tools with no login.** The phone that created a shop sees Edit and Seller tools; visitors don't. This uses the device's own storage instead of accounts.
- **Fully bilingual.** Arabic and English, including order messages, the poster, place names, and phone numbers typed in Arabic digits.

## 6. What is real and what is simulated

| Part | Status |
|---|---|
| Shop builder, shop link and QR code | ✅ **Live**, works for anyone |
| WhatsApp ordering from a real shop | ✅ **Live**: opens a real WhatsApp chat with the seller's number |
| Save shop, My shops, Edit my shop | ✅ **Live**, stored on the user's own phone |
| Arabic / English | ✅ **Live** |
| Seller tools (hours, location, Instagram, "Tell past customers") | ✅ **Live** |
| "List my shop in Discover" | ✅ **Live**: opens a request (GitHub issue) to the maintainer, who adds the shop to `shops.json` |
| **Demo shop "Umm Saeed Dates & Honey"** | ⚠️ **Simulated**: fictional; its order button only shows a preview |
| **8 shops on the Discover map** | ⚠️ **Simulated**: fictional sample shops, placed at real Al Dhafra town coordinates. Their orders only show a preview |
| Partnership with a real Al Dhafra business | ❌ Not yet. No partnership is claimed |

## 7. Known limits

- Editing a shop creates a new link, so the seller should print a new QR poster. The old link still opens the old version.
- Product photos are not supported yet, because photos are too large to fit inside a link. This would need a small image service.
- Saved shops live on one phone. If the visitor clears the browser data, the list is lost (the shop links still work).
