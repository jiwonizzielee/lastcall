# Last Call: clickable prototype

A clickable prototype of **Last Call**, a grocery marketplace for Cornell students (Riya, Izzie, Ai).

## Run it

Open `index.html` in a browser. There's no build step and nothing to install.

If you want to open it on your phone over Wi-Fi, serve it with `python3 -m http.server` and visit `http://<your-ip>:8000`.

## What's in it (Phase 1 / MVP)

| PRD requirement | Where it lives in the prototype |
| --- | --- |
| FR-01 Verify Cornell email | Sign-in accepts only `@cornell.edu` addresses. A 6-digit code is shown on screen because no email is sent. |
| FR-02 / FR-10 Create listing | **Sell** tab: photo, name, price or Free, best-by date (must be in the future), unopened and packaged check, and pickup area |
| FR-03 Listing details | Tap any card |
| FR-04 Browse and filter | **Browse** tab: search, price chips, pickup-area filter, sort |
| FR-05 / FR-06 Claim and reserve | Claim, then the seller accepts or declines. Only one buyer can hold an item at a time. |
| FR-07 / FR-11 Pickup chat and privacy | Chat opens after the seller accepts. Only the general area is public. |
| FR-08 Completion | Seller taps **Mark handed off** and buyer taps **Confirm received**. The item becomes Completed only after both. |
| FR-09 Cancel / decline | The item goes back to Available, or to Expired if its best-by date has passed |
| FR-12 Report | Use the 🚩 on a listing or in chat. Reports show up in the admin queue. |

## Demo tips

- The panel next to the phone (below it on mobile) lets you **switch accounts** so you can play both buyer and seller.
- With **Demo students respond automatically** on, the demo students react to what you do. They accept your claims, reply in chat, confirm handoffs, and request items you post.
- **Pilot metrics** show the PRD's north star, completed exchanges per week, plus the supply, demand and follow-through numbers. They update live as you use the app.
- Data is saved in your browser's localStorage. Use **Reset demo data** to start over.

Not built, on purpose (per the PRD): delivery, in-app payments, and the Phase 2 features (dietary filters, "Use Soon" tags, map, food requests).
