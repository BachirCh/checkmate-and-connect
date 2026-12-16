# `/products` implementation plan

**V1 launches a public product catalogue without changing `/join`.** An organizer links an existing approved member to an email once. After that, the member signs in by email code and publishes without organizer help. **V2 moves email verification into `/join`** so new members get that link automatically.

## V1 — Public catalogue and member publishing

### 1. Add two pages

| Page | Who can use it | What it does |
|---|---|---|
| `/products` | Everyone | Shows published listings and an **Add a product** button. |
| `/products/new` | Approved, linked members | Handles email sign-in when needed, then shows the publishing form. |

Each listing has **a title, a description, one website or social-media URL, and 1–4 photos**. The first photo is the cover. The catalogue shows the seller’s public member name, not their login email. For V1, the external link is how a visitor contacts the seller or buys the product; there is no checkout or messaging system.

### 2. Keep public content and private account data separate

| Service | What it stores |
|---|---|
| **Supabase Auth** | The member’s email and login account. It sends and verifies the one-time code. |
| **Supabase database** | A private link between the Supabase user ID and the existing Sanity member ID. Make each ID unique so one account maps to one profile and vice versa. |
| **Sanity** | A `product` document containing the public listing fields, ordered photo references, seller profile reference, and publication date. |
| **Cloudinary** | The product photos. |

Sanity remains the source of truth for **whether a member is approved**. There is no separate “seller” role to maintain. Seller emails, Supabase user IDs, and the private linking table do not go into the public catalogue.

### 3. Enroll existing members without making them rejoin

For V1, use an **organizer-only manual process**, not a new account-claiming interface:

1. An existing member gives an organizer their email, for example in person at the meetup.
2. The organizer identifies the correct **approved** Sanity profile, provisions the member’s Supabase login if needed, and records the link between the two IDs. This can be done through the existing service dashboards; no new admin page is needed for launch.
3. The organizer tells the member they can now use **Add a product** with that email.
4. From then on, the member only needs access to their inbox. The organizer does not approve each login or listing.

**During V1, people who join through the unchanged `/join` use this same manual linking process after profile approval.** Don’t match people automatically by name or let someone select a public profile to claim.

### 4. Add member email-code sign-in

When someone opens `/products/new`:

- **Already signed in and linked to an approved profile:** show the product form immediately.
- **Not signed in:** ask for their email, send a code through Supabase, and let them enter it on the page. Configure the email template to show the code and configure production email delivery.
- **Not enrolled:** don’t create an account from the V1 seller login. Explain that existing members need an organizer to link their email first. Use a neutral send-code response that doesn’t disclose which addresses are registered.
- **Signed in but unlinked or unapproved:** don’t allow publishing. Explain whether organizer linking or profile approval is needed.

Keep member access separate from the existing admin role check: **being allowed to publish must not grant access to `/admin`.**

### 5. Upload and publish

1. The member enters the listing details, chooses 1–4 photos, and sees which photo will be the cover.
2. The server verifies the member before authorizing signed uploads to Cloudinary. Enforce image type and size limits and show which upload failed if something goes wrong.
3. On **Publish**, the server checks the session and current approval status again. It validates the text, the `https`/`http` link, and that there are **1–4 successfully uploaded images belonging to this submission**. The server sets the seller from the private account link; it does not accept a seller ID from the form.
4. Create the Sanity listing only after validation succeeds. Refresh the catalogue and show the member a confirmation. Prevent a double-click or retry from creating duplicate listings.

**Approved members publish immediately.** Organizers can correct or remove listings in Sanity Studio. If the dataset is public, removing a listing should **unpublish or delete the published document**, not just hide its card on `/products`. Member self-editing is outside V1; organizers handle corrections for this release.

### 6. V1 acceptance checks

- A visitor can browse listings without logging in but cannot upload or publish.
- An existing approved member can be linked, sign in with a real email code, and publish **without rejoining**.
- A verified email alone is insufficient: unlinked, pending, and rejected members cannot publish. A member whose approval changes while the form is open cannot submit it.
- A listing with **one** or **four** valid photos succeeds; zero or five photos, invalid links, and failed uploads do not produce a listing.
- A published listing appears in the catalogue; organizer removal takes it out. No seller login email appears in the listing or public Sanity document.
- Existing `/join` submissions and admin login still work.

## V2 — Verify email during `/join`

1. **Verify first.** A new applicant enters their email on `/join` and confirms the Supabase code. Unlike V1 seller sign-in, this signup flow can create a new account.
2. **Submit the profile.** The applicant completes the existing member form. The server creates the Sanity profile as `pending` and links it privately to the verified Supabase user ID. Make retries safe so a failed submission or refresh doesn’t create duplicate profiles.
3. **Keep the existing approval step.** Email verification proves inbox ownership, not membership. A pending applicant cannot publish. Once an organizer approves the profile, `/products/new` works automatically—no second invitation or linking step.
4. **Preserve existing accounts.** Someone already linked in V1 is recognized and does not create another profile. Older members who never linked an email can still use the organizer-assisted process.

**V2 is complete when a new member can go from `/join` → email verification → profile approval → first published product, with the organizer doing only the normal membership approval.**
