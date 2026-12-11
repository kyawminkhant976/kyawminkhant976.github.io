# 满多翠 — Burmese Jade Atelier

Static showcase and private admin interface. The public site is hosted on GitHub Pages; Supabase provides Auth, Postgres, and private image storage. No credentials are stored in this repository.

## Supabase setup

1. Create a Supabase project and copy its **Project URL** and **Publishable key** (or legacy anon key).
2. In **Storage**, create a bucket named `jade-product-photos`. Keep it **private**. Set an image size limit and allow the image formats you intend to upload (for example JPEG, PNG, and WebP).
3. Open **SQL Editor**, run [`supabase/schema.sql`](supabase/schema.sql). It creates `products`, `product_photos`, `site_content`, `admin_users`, RLS policies, and Storage access policies. The SQL expects the bucket from step 2 to exist.
4. In **Authentication → Sign In / Providers → User Signups**, disable public signups. In **Authentication → Users**, create or invite your own administrator account. No registration form is provided by this site.
5. Copy the administrator's Auth user UUID from the Users page. In SQL Editor run:

   ```sql
   insert into public.admin_users (user_id)
   values ('YOUR-AUTH-USER-UUID');
   ```

   Replace the placeholder with the UUID from the dashboard. This allowlist insert is done by the project owner; the browser cannot grant itself admin access. To remove access later, delete that row.
6. In **Authentication → URL Configuration**, set the Site URL to the deployed GitHub Pages URL and add that URL plus `.../admin.html` under Redirect URLs. For a project site, the URL usually includes the repository path, such as `https://OWNER.github.io/REPOSITORY/`.

The table policies allow anonymous visitors to select published products, their photos, and the public site content. All product/content writes and Storage uploads/changes/deletes require a signed-in user whose Auth UUID is in `admin_users`. The product photo bucket is private; downloads are policy-checked and permitted to visitors only while the associated product is published. Supabase Auth does not create administrators through this app.

## GitHub Pages deployment

1. In repository **Settings → Secrets and variables → Actions → Variables**, add:
   - `SUPABASE_URL`: the project URL from Supabase.
   - `SUPABASE_PUBLISHABLE_KEY`: the project's publishable key (or anon key).
2. In **Settings → Pages → Build and deployment**, choose **GitHub Actions**.
3. The repository-root workflow is `.github/workflows/deploy-pages.yml`. It deploys on pushes to `main` that affect `ownprojects/满多翠/` or the workflow itself, and on manual dispatch. If the deployment branch has a different name, update `branches: [main]` there.
4. Push to `main` or run the workflow from the Actions tab. It creates `js/supabase-config.js` in the deployment artifact from the two repository variables. That generated file is not committed.

The Supabase URL and publishable/anon key are public browser configuration. They are passed to the deployed frontend and do not grant write access by themselves; RLS policies are the security boundary. Never add a Supabase `service_role` or secret key, administrator password, or other secret to repository variables used by the frontend, source files, or this repository. If a service-role key is ever needed for a future server-side task, it must live only in that server's protected environment.

## Use the admin page

Open `/admin.html` (for a project site, `https://OWNER.github.io/REPOSITORY/admin.html`) and sign in with the administrator created in Supabase. The dashboard supports creating, editing, publishing/unpublishing, and deleting products; multiple ordered photos; and editing About/contact copy. Products remain hidden publicly until published.

For local development, create a temporary `js/supabase-config.js` with the public URL and publishable key, then remove it before committing. Use only the publishable/anon key. The configured workflow generates this file automatically for deployment.

## Existing showcase assets

The existing local images and video remain under `assets/`. Product records are now loaded from Supabase. Replace sample product content with verified item information in `/admin.html` before publishing. Search, responsive pagination, detail galleries, and zoom continue to operate on the published records.
