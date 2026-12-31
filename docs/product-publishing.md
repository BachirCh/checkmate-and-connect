# Product submissions and review

Anyone can use `/products/new` without an account or email. A submission has a seller name, title, description, HTTP(S) link, and 1–4 JPEG, PNG, or WebP photos (up to 4 MB each). The first photo is the cover.

Each submission is stored in Sanity as a `product` document with the status Pending, the same way member submissions work. To review it in Sanity Studio, open **Product**, choose Approved or Rejected, and click **Publish**. Only approved products appear on `/products`.

**Admin → Products** is an optional alternative that changes the same documents. It can also delete reviewed listings.

The dataset is public, so pending and rejected products (like members) can be read through the Sanity API even though the website does not show them.

## Setup and checks

- Use a test Sanity dataset with a server-only `SANITY_AUTH_TOKEN` that can write to it, and a test Cloudinary account with `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`. The production GitHub Actions secret `SANITY_AUTH_TOKEN` also needs permission to deploy Studio.
- Set up [admin authentication](../lib/auth/README.md) with migration `002_admin_roles.sql`. Product submissions no longer use Supabase seller accounts or member-link migrations. Existing migration history and stored links are left intact.
- Cloudflare uses the two rate-limit bindings in the Wrangler configs. Plain `next dev` uses local, process-wide limits instead.

1. In a signed-out window, submit a product at `/products/new` with one photo. Check that the confirmation appears and that the product is absent from `/products`.
2. In Sanity Studio, open the pending product and check the text, link, and photos. Set it to Approved, publish, and verify that it appears in `/products` exactly once.
3. Submit a second product with four photos and reject it. Verify that it moves to Rejected and stays out of `/products`.
4. Try deleting an approved listing and cancel the confirmation. It should stay listed. Confirm deletion and verify that it disappears from the Approved tab and `/products`. Delete the rejected listing and verify that it disappears from the Rejected tab. Pending listings should have no Delete button.
5. Check invalid links, unsupported files, expired forms, and retrying an already submitted form. They must not create additional listings. Verify that `/admin/products` requires admin sign-in and that `/admin/members/links` is gone.
