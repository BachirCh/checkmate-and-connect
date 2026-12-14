# Test member product publishing

1. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env.local` to the test project. No Supabase secret key is needed. Deployments using the old env variable also need to switch to the new name.
2. Run [the member-link migration](../supabase/migrations/003_product_member_accounts.sql) in the test project's SQL Editor. For a fresh test project, this feature doesn't need the legacy admin hook or tables. If a project uses a custom Auth hook that changes the JWT `role`, that role must exist in Postgres and be usable by PostgREST; the migration grants the RPC to existing `user` and `admin` roles.
3. In Supabase Auth, enable the email provider and put `{{ .Token }}` in the **Magic Link** template instead of `{{ .ConfirmationURL }}`. Set the email OTP length to eight digits and configure custom SMTP when testing real delivery beyond project team addresses.
4. In Auth → Users, create or reuse a test user. In Sanity, find a **published, approved** member. Run this as an organizer from the SQL Editor, with the two real IDs:

   ```sql
   insert into product_accounts.member_links (user_id, sanity_member_id)
   values ('<Supabase Auth user UUID>', '<published Sanity member _id>');
   ```

5. Configure the Sanity dataset and server-only `SANITY_WRITE_TOKEN`, and set `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`. Use test Sanity and Cloudinary environments if you don't want test listings and photos written to the live services.
6. Visit `/products/new`, enter the code, and publish a listing. Check that one and four photos both work, that a failed photo or unapproved profile doesn't publish, and that retrying a successful submission doesn't create a second listing. Unpublish the test listing in Studio and check that it disappears from `/products`.
