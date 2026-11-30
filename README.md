# Last Call: clickable prototype

A clickable prototype of **Last Call**, a grocery marketplace for Cornell students (Riya, Izzie, Ai).

## Run it

Open `index.html` in a browser. There's no build step and nothing to install.

If you want to open it on your phone over Wi-Fi, serve it with `python3 -m http.server` and visit `http://<your-ip>:8000`.

## What's in it (aligned to PRD v1.0)

| PRD requirement | Where it lives in the prototype |
| --- | --- |
| FR-01 Verify Cornell email | Sign-in accepts only `@cornell.edu` addresses. A 6-digit code is shown on screen because no email is sent. New users agree to the community rules. |
| FR-02 / FR-10 Create listing | **Sell** tab: photo, name, price or Free, best-by date (must be in the future), *unopened & sealed* and *store-bought, not homemade* checks, pickup area. Names or notes that mention homemade, leftover or opened food are rejected. |
| Persona C: label photo | Optional ingredient/allergen label photo on the Sell form, shown as **Package label** on the listing with a "never allergen-safe" disclaimer |
| FR-03 Listing details | Tap any card |
| FR-04 Browse and filter | **Browse** tab: search, price chips, pickup-area filter, sort, and a **Diet & allergens** filter (dietary claims like vegan / gluten-free, and hide items listing any of the top 9 allergens). Items that pass their best-by date are pulled automatically. |
| FR-05 / FR-06 Claim and reserve | Several students can request the same item while it's Pending. The seller accepts one, the item becomes Reserved, and every other request closes. |
| FR-07 / FR-11 Pickup chat and privacy | Chat opens after the seller accepts. Only the general area is public. |
| FR-08 Completion | Seller taps **Mark handed off** and buyer taps **Confirm received**. The item becomes Completed only after both. |
| FR-09 Cancel / decline | The item goes back to Available only if it's still in date. If packaging damage is reported at pickup, the item is held as **Under review** and doesn't go back on sale. |
| FR-12 Report | 🚩 on a listing (listing reasons) or in a pickup chat (pickup reasons, with an option to cancel). Reports appear in the **Moderation queue** with Dismiss / Take down. |
| FR-13 – FR-15 Offers (stretch) | **Make offer** below the asking price. The seller can accept, counter or decline, and the buyer can accept or decline the counter. The agreed price is recorded on the reservation, and payment stays outside the app. You can turn it on or off in the demo panel. |

## Demo tips

- The panel next to the phone (below it on mobile) lets you **switch accounts** so you can play both buyer and seller. Switch to Maya to see two students asking for the same granola.
- With **Demo students respond automatically** on, demo students accept or counter your offers, reply in chat, confirm handoffs, and send two competing requests for anything you post.
- **Pilot metrics** show the north star (completed exchanges per week) plus supply, demand, viewed → claimed, follow-through, median time to acceptance, seller:buyer balance, repeat participants, offer acceptance and reports. A **What to fix next** readout applies the PRD's decision rule: lots of browsing but few claims means fix pricing and relevance; claims that don't turn into pickups mean simplify coordination.
- Data is saved in your browser's localStorage. Use **Reset demo data** to start over.

Not built, on purpose (per the PRD): delivery, in-app payments, allergen certification, and the rest of Phase 2 ("Use Soon" tags, map, food requests, recommendations).

**Diet & allergen filters.** When posting, sellers can tag what the package label says (dietary claims, plus allergens from its "Contains" / "May contain" statement). Tags only count when the listing has a label photo, so buyers can check them against the label. With any diet or allergen filter on, items without a label-backed tag are hidden instead of being guessed at. The app still never calls an item "allergen-safe".
