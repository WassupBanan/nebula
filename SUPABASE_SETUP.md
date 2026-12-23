# Nebula cloud setup
Nebula is configured for one personal owner account. Visitors can read the public profile; editing requires your authenticated Supabase user.

## 1. Create the Supabase project
1. Create a project at https://supabase.com.
2. In Authentication → Providers → Email, keep email/password enabled.
3. Disable public sign-ups in Authentication settings.
4. Create your owner user in Authentication → Users → Add user. Confirm the email if prompted.
5. Copy the Project URL and anon/publishable key from Project Settings → API.

## 2. Configure the website
Edit the existing supabase-config.js file and replace its two placeholders with your project URL and anon/publishable key. The anon key is intended for browser use; never put a service-role key in this repository.

## 3. Run the database setup
Open Supabase SQL Editor, paste supabase-setup.sql, and run it. This creates the profile table, row-level security policies and public asset bucket with owner-folder upload rules.

## 4. Deploy and test
Deploy as a static site (GitHub Pages or your existing host). Ensure supabase-config.js is served at the site root. Open dashboard.html and sign in with the owner user.

## Notes
- Settings load across devices after signing in to the editor.
- Uploaded files are stored in the nebula-assets bucket. Public profile media uses public URLs.
- The profile JSON is public. Never put private information in it.
- This release intentionally has no public registration, password reset UI or multi-user profile routing.
- For local testing, use a local web server; ES module imports do not work reliably from file:// URLs.
