# john-port

Portfolio for John Olubiyi Akinola. See `PRD.md` and `CLAUDE.md`.

```bash
npm run dev        # http://localhost:3000
npm run dev:lan    # also reachable from a phone on the same Wi-Fi
npm run lint && npm run typecheck && npm run build
```

Until the admin is connected, the site shows the text and videos in `src/lib/content.ts`. Afterwards they come from the database and are edited at `/admin`.

## Connect the admin

Do this once. It takes about ten minutes.

1. **Create a project** at [supabase.com](https://supabase.com/dashboard). The free plan is enough to start. Pick a region near your visitors.
2. **Create the tables.** Copy the setup file, then paste it into **SQL Editor** in Supabase and press **Run**:

   ```bash
   pbcopy < supabase/setup.sql
   ```

   It creates the tables, their access rules, the photo folder and today's videos and text. Running it again changes no content.
3. **Close public sign-up.** Under **Authentication > Sign In / Providers**, turn off **Allow new users to sign up**.
4. **Create your account.** Under **Authentication > Users**, choose **Add user > Create new user**. Enter your email and a password of at least 12 characters, and keep **Auto Confirm User** ticked.
5. **Make that account an admin.** In **SQL Editor**, run this with your name and email:

   ```sql
   insert into public.admins (user_id, name)
   select id, 'Your name' from auth.users where email = 'you@example.com';
   ```

   It should say one row was added. An account without this step cannot open the admin.
6. **Allow the password links.** Under **Authentication > URL Configuration**, set **Site URL** to `https://johnakinola.vercel.app` and add these **Redirect URLs**:
   - `https://johnakinola.vercel.app/admin/auth`
   - `http://localhost:3000/admin/auth`
7. **Add the two values.** The **Connect** button at the top of the project shows the project URL and the publishable key. Put them in `.env.local`, and in Vercel under **Settings > Environment Variables**:

   ```
   NEXT_PUBLIC_SUPABASE_URL=
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
   ```

   Never use the secret key here; the site does not need it.
8. **Restart** `npm run dev`, open `/admin` and sign in. On Vercel, redeploy so it picks up the values.

Good to know:

- **Another admin:** repeat steps 4 and 5. To remove one, delete their row from `admins`; it takes effect at once.
- **Password emails:** Supabase's own email service only writes to members of the Supabase team, about two an hour. For anyone else, add an email service such as Resend under **Authentication > Emails > SMTP Settings**. You can always set a password for someone in **Authentication > Users**.
- **Free projects pause** after a week without activity. The public site stays up, but the admin and new deploys need the project restored from the Supabase dashboard.
- **Changing the tables:** edit `supabase/schema.sql`, run `npm run db:setup` to rebuild `setup.sql`, then run it in the SQL Editor.
