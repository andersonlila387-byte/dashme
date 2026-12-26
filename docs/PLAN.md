# PLAN.md — Social Gifting & Anonymous Greetings Platform

## 1. Product overview

Build a mobile-first social gifting platform where people can create a personal profile/link, receive greetings and gifts, and send thoughtful surprises to other people.

The product combines:
- Anonymous-message social experiences.
- Personal gift pages and wishlists.
- Digital greetings and reveal cards.
- Real-world gift purchasing and delivery.
- Social sharing and repeat engagement.

The platform should feel like a modern social app, not a conventional ecommerce storefront.

### Product promise
**Give something. Receive something. Make someone's day.**

The experience should work for ordinary greetings as well as digital and physical gifts. A purchase must never be required to send a greeting.

## 2. Design references and creative direction

### Primary UI/UX reference: NGL
Use the interaction patterns and simplicity of the popular **NGL: Anonymous Q&A** app as the primary reference for:
- A personal profile with a unique shareable link.
- A prominent “send me something” call-to-action.
- Visitors being able to submit content without creating an account.
- A recipient inbox containing incoming submissions.
- A mobile-first, social-app layout.
- Simple sharing flows designed for social media.

Reference product: **NGL — Not Gonna Lie (Anonymous Q&A app)**.

Reference search terms for design research:
- “NGL anonymous app home screen”
- “NGL anonymous messages inbox”
- “NGL share profile link screen”
- “NGL send anonymous message web page”

### Secondary references
Use gift registry/wishlist products for the gift selection and recipient wishlist experience, and modern digital greeting-card products for greeting creation and reveal animations.

### Important originality requirement
NGL is a reference for interaction patterns only. Do not copy its logo, name, exact screen layouts, illustrations, proprietary assets, text, or visual identity. Create an original brand, visual system, components and wording for this product.

### Desired visual direction
- Mobile-first, polished social app.
- Clean light interface with a restrained primary accent (violet/purple or another cohesive brand colour).
- Soft neutral backgrounds, strong readable typography and clear hierarchy.
- Compact, purposeful cards; avoid a generic ecommerce dashboard.
- Friendly, expressive gift illustrations and tasteful reveal animations.
- Bottom navigation on mobile; responsive sidebar/top navigation where appropriate on desktop.
- Accessible contrast, visible focus states and comfortable touch targets.
- Avoid excessive gradients, oversized headings, excessive rounded cards and clutter.

## 3. User types and access

### A. Registered recipient / member
Can:
- Create and manage a profile and unique public link.
- Receive anonymous or identified greetings and gifts.
- Manage a wishlist.
- View and claim eligible gifts.
- Set privacy and notification preferences.
- Send greetings and gifts to other people.

### B. Visitor / sender
A visitor should be able to open a member's public link and send a greeting without registering.

For gifts involving payment, the visitor may continue as a guest or create an account. Keep the initial flow short and explain when account creation is actually necessary.

### C. Admin / operations
Can:
- Manage members, reports and moderation.
- Manage gift catalogue, categories, vendors and product availability.
- Review orders, payments, fulfilment and delivery status.
- Manage refunds, disputes and support requests.
- Configure greeting templates, occasions and platform settings.

### D. Vendor / fulfilment partner (future or phased)
Can:
- Manage assigned products and stock/availability.
- Receive and process assigned orders.
- Update fulfilment status.
- Provide delivery/dispatch details.
Vendor access must be restricted to the information needed to fulfil an order. Never expose a recipient's private account data unnecessarily.

## 4. Main product experiences

The three primary actions should be immediately clear:

1. **Receive** — Create a personal page and share it so people can send greetings or gifts.
2. **Give** — Send someone a greeting, digital gift, physical gift or contribution.
3. **Create a greeting** — Make a personalised digital card and share it.

The home/marketing page should explain these actions in simple language and show how the experience works.

## 5. Information architecture and navigation

### Public website
- Landing page
- How it works
- Explore occasions
- Public profile / gift page (`/@username` or `/u/username`)
- Public wishlist
- Greeting creation and send flow
- Gift catalogue and product detail
- Checkout
- Gift claim page
- Sign in / sign up
- Terms, privacy, help and contact

### Authenticated app
Mobile bottom navigation:
- **Home** — Overview, profile link, quick actions and recent activity.
- **Inbox** — Received greetings, digital gifts and physical gift notifications.
- **Give** — Find a person, create a greeting or choose a gift.
- **Wishlist** — Saved and publicly shareable desired gifts.
- **Profile** — Profile settings, privacy, account and preferences.

Keep navigation labels short and make the active state obvious. On desktop, adapt the same information architecture to a compact sidebar or top navigation.

## 6. Core screens and functional requirements

### 6.1 Landing page
Purpose: explain the platform and move visitors into Give or Receive.

Content:
- Clear headline and concise supporting copy.
- Primary actions: “Receive a gift” and “Give a gift”.
- Secondary action: “Send a greeting”.
- Short three-step explanation.
- Example of a public gift page and a gift reveal.
- Trust note explaining anonymous sending and privacy.
- Occasions/categories preview.

Suggested copy:
**“A little surprise can make someone's day.”**
“Send a thoughtful greeting, surprise someone with a gift, or create your own page to receive both.”

### 6.2 Registration and onboarding
- Sign up/sign in using email or phone, subject to selected authentication provider.
- Verify contact details.
- Choose a unique username.
- Add display name and optional profile image/avatar.
- Create public profile URL.
- Explain public profile visibility and anonymity settings before publishing.
- Allow the user to skip nonessential profile details.

### 6.3 Home
Show:
- Greeting and profile identity.
- Prominent personal link with Copy and Share actions.
- “Your page is live” state and a preview action.
- Quick actions: Receive a gift, Send a gift, Create a greeting, Edit wishlist.
- Recent inbox activity and gift/order status.
- Helpful empty states that explain how to share the profile link.

Avoid inventing statistics or showing fake activity. Empty states should be useful and honest.

### 6.4 Public profile / receiving page
Example URL: `domain.com/@joseph`.

Show only information the member has chosen to make public:
- Display name and avatar.
- Optional short bio and occasion.
- A clear prompt such as “Send Joseph a surprise”.
- Actions:
  - Send a greeting.
  - Send a digital gift.
  - Send a real gift.
  - View wishlist (if enabled).

Visitors should not need an account to send a basic greeting. The page must work well when opened inside social-media in-app browsers.

Privacy:
- Never display a recipient's delivery address, phone number, email or private account information.
- Let members control whether their wishlist, bio and occasion are public.
- Provide report/block options and rate limiting for abuse.

### 6.5 Send a greeting
Visitor flow:
1. Choose a greeting style/occasion.
2. Write a message or choose a template.
3. Choose anonymous or identified sending, subject to platform policy.
4. Preview the card.
5. Submit.
6. Show a confirmation.

Greeting features:
- Christmas, birthday, friendship, love, appreciation, congratulations, graduation, wedding and general greetings.
- Editable message and sender display name.
- Optional digital card theme.
- Shareable reveal page.
- Free basic templates; optional premium templates later.

Do not allow threats, harassment, impersonation or abusive content. Provide recipient controls to report, block or restrict anonymous submissions.

### 6.6 Give a digital gift
- Browse digital gift categories and available gift cards/vouchers.
- Select a value or item.
- Add an optional personal greeting.
- Choose anonymous or identified sending.
- Pay through a supported payment provider.
- Create a gift notification for the recipient.
- Recipient sees clear claim/redeem instructions.
- Record redemption status and expiry/terms where applicable.

A digital gift must represent a real redeemable value or clearly described digital item. Do not label a simple animation as a purchased gift.

### 6.7 Give a physical gift
- Browse searchable product catalogue.
- Filter by occasion, category, price and delivery availability.
- View product images, descriptions, price and fulfilment details.
- Select product/variant and quantity.
- Add a greeting.
- Choose anonymous or identified sending.
- Enter payer details and complete payment.
- Create an order and gift notification.
- Recipient securely provides or confirms delivery details.
- Show order and delivery progress.

Initial product categories for a Nigeria-first launch:
- Gift boxes and hampers.
- Cakes and confectionery.
- Flowers.
- Chocolates.
- Perfumes and personal-care gifts.
- Fashion accessories.
- Food packages.
- Digital vouchers/gift cards.

Do not promise delivery until vendor coverage, stock, location and delivery fee have been confirmed. Clearly display delivery regions, expected timelines, substitutions and refund terms.

### 6.8 Receive / personal gift page setup
Member can:
- Create or edit a public receiving page.
- Select an occasion (optional).
- Add a short description.
- Add products to a wishlist.
- Set wishlist visibility.
- Copy/share the unique link.
- Preview the page as a visitor.

Wishlist behaviour:
- Members can add products from the platform catalogue.
- Visitors can purchase a wishlist item for the member.
- Mark an item as purchased/reserved to reduce duplicate gifts, without revealing the buyer if anonymous.
- Do not reveal purchaser identity when anonymity is selected.
- Do not promise that an item is reserved until payment is confirmed.

### 6.9 Inbox
Use a social inbox presentation inspired by NGL's simple incoming-message experience, adapted for gifts.

Tabs/filters:
- All
- Greetings
- Digital gifts
- Physical gifts
- Group gifts (when implemented)

Each inbox item should show:
- Type of incoming item.
- Sender label: name or “Anonymous”.
- Short message preview.
- Received date.
- Status: new, opened, claimed, redeemed or delivered, as appropriate.

Opening an item:
- Reveal the greeting with a tasteful animation.
- Show the gift details and clear next action.
- For a physical gift, provide a secure “Claim gift” flow.
- For a digital gift, provide redeem instructions.
- Allow a thank-you response if the sender can be contacted or the platform supports a safe reply mechanism.

Provide report, block and delete controls for abusive or unwanted content. Deleting an inbox item must not silently cancel an already-paid order.

### 6.10 Gift reveal
This is a signature experience:
- A gift notification/preview.
- Animated wrapped gift or envelope.
- User taps “Open gift”.
- Reveal greeting and sender identity if disclosed.
- Show actual gift details.
- Show the correct next action: claim, redeem, track delivery or send thanks.

Respect reduced-motion preferences. The gift details must remain accessible if animation is disabled or fails.

### 6.11 Wishlist
- Search and browse catalogue.
- Add/remove products.
- Optional priority or note.
- Reorder items.
- Set public/private visibility.
- Share wishlist/profile link.
- Show purchased status without disclosing anonymous buyer information.

### 6.12 Profile and privacy settings
- Edit username/display name/avatar/bio.
- Manage public page visibility.
- Choose whether anonymous greetings are accepted.
- Restrict or disable anonymous sending.
- Manage blocked users and reports.
- Manage notification preferences.
- Manage account and data deletion requests.

## 7. Real gifting: order, payment and delivery rules

Physical and paid digital gifts require backend-controlled workflows.

### Payment
- Use a supported payment gateway such as Paystack or Flutterwave, subject to business onboarding and approval.
- Verify payment server-to-server using signed webhooks and/or gateway verification APIs.
- Never trust a frontend success redirect as proof of payment.
- Use idempotency/order references to prevent duplicate orders.
- Store transaction references and auditable status changes.
- Handle pending, successful, failed, reversed and refunded payments.

### Gift claim and delivery privacy
- The sender should not need to know the recipient's private delivery address.
- After payment confirmation, notify the recipient to securely enter or confirm delivery details.
- Validate the delivery area and calculate/confirm delivery cost before accepting the claim.
- Restrict address access to authorised fulfilment staff and the assigned vendor/courier.
- Define what happens when the recipient does not claim a gift before expiry.
- Do not expose private recipient details to anonymous senders.

### Order lifecycle
Suggested states:
`pending_payment → paid → awaiting_recipient_details → awaiting_fulfilment → processing → dispatched → delivered`

Additional terminal/exception states:
`payment_failed`, `cancelled`, `refunded`, `delivery_failed`, `claim_expired`, `disputed`.

State transitions must be validated on the backend and recorded in an audit trail.

### Vendor and delivery operations
- Start with a small, verified vendor network in supported cities.
- Confirm stock and fulfilment capability before accepting an order.
- Define vendor service levels, substitution approval and cancellation rules.
- Add delivery tracking only where the logistics partner provides reliable status data.
- Admin must be able to resolve exceptions and communicate with both parties.

## 8. Group gifting (phase after MVP)
- A member or visitor starts a group gift for a recipient.
- They choose a target amount or a specific gift.
- Create a contribution link.
- Contributors pay individually.
- Display progress without exposing private payment details.
- Only purchase/dispatch when the funding threshold is met.
- Define refunds if the target is not reached by the deadline.
- The recipient receives one combined gift reveal and greeting.

Do not launch group gifting until payment reconciliation, refund handling and contributor privacy are implemented.

## 9. Notifications
Channels can include in-app notifications and email initially; SMS/WhatsApp can be added after provider and consent review.

Notify users about:
- New greeting.
- New digital gift.
- New physical gift.
- Gift claim required.
- Order status change.
- Delivery update.
- Group gift contribution or completion.
- Thank-you message.

Avoid revealing sensitive gift details in lock-screen/email previews when the recipient has chosen a private/surprise experience.

## 10. Moderation, trust and safety
Anonymous sending creates abuse risks and must not be treated as an unrestricted feature.

Required controls:
- Report greeting/profile.
- Block sender where an account identity exists.
- Disable or restrict anonymous submissions.
- Rate-limit submissions by account, IP/device signals and time window, using privacy-conscious controls.
- Spam and malicious-link detection.
- Message length and content limits.
- Admin moderation queue and audit logs.
- Clear community guidelines.
- Protect users from impersonation, threats, harassment and unwanted sexual content.
- Provide a route to appeal moderation decisions.

Do not promise perfect anonymity. Explain that anonymity to the recipient does not mean the platform has no security or abuse-prevention records. Collect only what is necessary and disclose it transparently in the privacy policy.

## 11. Suggested technical architecture

The original static Vite-only plan is not enough for accounts, inbox persistence, payments, orders or delivery. Retain a modern frontend but introduce a backend.

Suggested stack:
- Frontend: Vite + TypeScript (vanilla TypeScript is acceptable; React is optional if the team prefers component-driven development).
- Backend: PHP or Go REST API.
- Database: MySQL.
- Web server: Nginx or Apache.
- Hosting: VPS or managed cloud environment with backups and monitoring.
- Payments: Paystack or Flutterwave after merchant approval.
- Email: verified transactional email provider or a properly configured mail service.
- Media: object storage for product and profile images.
- Background jobs: payment webhook processing, notifications, expiry tasks and order updates.

Keep the API modular:
- Authentication and profiles.
- Public pages and wishlists.
- Greetings and inbox.
- Catalogue and vendors.
- Payments and transactions.
- Gifts, orders and fulfilment.
- Notifications.
- Moderation and reporting.

Security requirements:
- Server-side validation and authorisation for every protected action.
- Secure password hashing and session/token handling.
- CSRF protection where cookie sessions are used.
- Rate limiting and abuse prevention.
- Parameterised SQL queries.
- Output escaping to prevent XSS.
- Secure upload validation if uploads are introduced.
- Secrets stored in environment/configuration outside source control.
- Backups, logging and monitoring.
- HTTPS everywhere.

## 12. Data model (initial entities)

Plan database entities for:
- users
- profiles
- profile_privacy_settings
- wishlists
- wishlist_items
- greeting_templates
- greetings
- inbox_items
- gift_categories
- products
- product_variants
- vendors
- vendor_products
- gifts
- gift_claims
- orders
- order_items
- payments
- refunds
- deliveries
- notifications
- reports
- blocks
- admin_audit_logs

Use unique public identifiers for profile and gift links. Do not expose sequential database IDs in public URLs.

## 13. Monetisation

Potential revenue:
- Margin/commission on physical products.
- Commission on digital gift cards.
- Delivery/fulfilment fee where disclosed.
- Premium greeting templates and card designs.
- Vendor promotion, clearly labelled as sponsored.
- Group-gifting service fee, disclosed before payment.
- Corporate and bulk gifting.

Keep basic greetings free so the platform remains useful even when someone cannot afford a physical gift.

## 14. MVP scope and phased delivery

### Phase 1 — Social greetings and profiles
- Registration and login.
- Unique username and public profile link.
- Public receiving page.
- Anonymous/identified greeting submission.
- Greeting inbox.
- Reveal experience.
- Share/copy link.
- Report/block and anonymous-submission controls.
- Basic notifications.

### Phase 2 — Real gifts
- Admin-managed product catalogue.
- Product detail and availability.
- Checkout and payment verification.
- Gift notification and secure claim flow.
- Recipient delivery details.
- Admin order management.
- Vendor fulfilment workflow.
- Basic order status and delivery tracking.

### Phase 3 — Retention and growth
- Wishlist.
- Digital gift cards.
- Thank-you replies.
- Scheduled greetings/gifts.
- Premium greeting templates.
- Group gifting.
- Vendor portal and more delivery integrations.

### Launch principle
Launch in a limited delivery area with a small number of dependable vendors before expanding. A smaller catalogue with reliable fulfilment is better than a large catalogue that cannot deliver.

## 15. Acceptance criteria

The MVP is ready when:
- A user can register, verify and create a unique profile link.
- A visitor can open the link on mobile without registering.
- A visitor can submit a greeting, with anonymous/identified behaviour clearly explained.
- The recipient sees the greeting in their inbox.
- The recipient can open and read the greeting with or without animation.
- Users can report/block unwanted content and control anonymous submissions.
- Sharing and copying profile links work on common mobile browsers.
- Private profile and delivery information is never exposed publicly.
- The UI is responsive from 320px mobile width through desktop.
- Empty, loading, success and error states are designed and implemented.
- Core flows are tested on real Android and iOS devices where available.

Real-gift acceptance criteria (before enabling paid physical gifts):
- Payment is verified by the backend.
- Duplicate webhook delivery cannot create duplicate orders.
- Recipient can securely submit delivery details.
- Vendor/admin can fulfil and update the order.
- Refund, cancellation and delivery-failure paths are documented and operable.
- No gift is advertised as deliverable outside confirmed service areas.

## 16. Out of scope for the first release
- Public social feed or follower system.
- Public comments and direct messaging.
- Live streaming or stories.
- Unmoderated anonymous chat.
- Crypto payments.
- International fulfilment.
- Automated vendor onboarding without review.
- AI-generated messages as a core dependency.

## 17. Final product direction

Build a social gifting experience inspired by the **NGL anonymous Q&A app's personal-link and inbox interaction model**, expanded into a trustworthy platform for anonymous greetings, digital gifts, wishlists and real-world gift delivery.

It should feel familiar to people who have used NGL, while being original in branding and purpose.

The core loop is:

**Create your page → Share your link → Receive greetings and gifts → Open the surprise → Send something to someone else.**

The platform's value is not just anonymity or ecommerce. It is making it easy for people to show care, surprise one another and feel appreciated.
