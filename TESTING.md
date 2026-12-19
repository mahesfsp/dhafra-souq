# Testing Dhafra Souq with real people

Everyone below is a real person from outside my team (I take part solo). I describe them by role only.

## Round 1 – Milestone 3 (14 Dec 2026)

### Tester 1 – Business analyst (banking)
- **How tested:** in person, on his own phone, 14 Dec
- **What he did:** opened a shop link as a customer, chose 5 products, entered his name and delivery emirate (Abu Dhabi) and tapped "Order on WhatsApp"
- **What worked:** the order message (items, quantities, 440 AED total, name, delivery area) arrived on the seller's WhatsApp exactly as expected
- **What he asked for:** product photos to build trust, and Arabic, because many Al Dhafra sellers prefer it
- **What I changed:** added a full Arabic/English switch, Arabic order messages and a bilingual QR poster. Photos are planned (see README)

### Tester 2 – Software tester (QA)
- **How tested:** in person, 14 Dec
- **What he did:** went through the full flow (open shop, save to "My shops", reopen, order) and tried wrong inputs (empty shop name, invalid phone number)
- **What worked:** the full flow, and the error messages for wrong inputs
- **What he asked for:** clearer wording for the delivery field, and a way to edit a shop after creating it
- **What I changed:** reworded the delivery fields and added "Edit my shop"

## Round 2 – Final version (Dec 2026)

### Tester 3 – (role)
- **How tested:** · **Date:**
- **What they did:**
- **What worked:**
- **What they said / asked for:**
- **What I changed or will change:**

### Tester 4 – (role)
- **How tested:** · **Date:**
- **What they did:**
- **What worked:**
- **What they said / asked for:**
- **What I changed or will change:**

## Key learnings

1. Ordering through WhatsApp felt natural, because sellers and customers already use it every day.
2. Arabic is important for Al Dhafra sellers, not optional.
3. Sellers need to be able to change their shop after the festival (prices, products, delivery).

## Script I use for testing

**Seller:** create a shop with your own WhatsApp number → get the link and QR → send it to the customer.
**Customer:** open the link → Save this shop → close and reopen from "My shops" → order on WhatsApp.
**Then ask:** What was confusing? What did you like? What's missing before you would really use it?
