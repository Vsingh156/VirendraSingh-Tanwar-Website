# Blog editor: one-time setup (for the developer)

The editor at `/virendrast_editor` is [Keystatic](https://keystatic.com) in **GitHub mode**: editors sign in with GitHub and every
save is a commit to `main`, which Vercel deploys. It is free (open source, no Keystatic Cloud account needed).
This takes about 10 minutes and is done once.

## 1. Create a GitHub App

Sign in to GitHub as **the account that owns the repo (Vsingh156)**, because only the owner can install the app on it.
Then go to **https://github.com/settings/apps/new** (or, if the repo belongs to an organisation,
`https://github.com/organizations/<org>/settings/apps/new`).

| Setting | Value |
|---|---|
| GitHub App name | Something unique, e.g. `virendrasingh-site-editor`. The slug in the app's URL is needed later. |
| Homepage URL | `https://virendrasingh.in` |
| Callback URL | `https://www.virendrasingh.in/api/keystatic/github/oauth/callback` |
| 2nd callback URL (click *Add Callback URL*) | `https://virendrasingh.in/api/keystatic/github/oauth/callback` |
| (optional) 3rd callback URL | `http://127.0.0.1:4321/api/keystatic/github/oauth/callback` (to use GitHub mode locally) |
| Expire user authorization tokens | ✅ ticked (default) |
| Request user authorization (OAuth) during installation | ✅ ticked |
| Webhook → Active | ⬜ unticked |
| Repository permissions | **Contents: Read and write**, **Pull requests: Read and write**, Metadata: Read-only (automatic) |
| Where can this GitHub App be installed? | Only on this account |

Click **Create GitHub App**, then on the app's page:

1. Copy the **Client ID**.
2. Click **Generate a new client secret** and copy it (shown once).
3. Note the **app slug**: the last part of `https://github.com/apps/<slug>`.
4. Click **Install App** (left menu) → your account → **Only select repositories** → `VirendraSingh-Tanwar-Website` → Install.

## 2. Add environment variables in Vercel

Vercel → the project → **Settings → Environment Variables**. Add these for **Production** (and Preview if you like):

| Name | Value |
|---|---|
| `KEYSTATIC_GITHUB_CLIENT_ID` | Client ID from step 1 |
| `KEYSTATIC_GITHUB_CLIENT_SECRET` | Client secret from step 1 |
| `KEYSTATIC_SECRET` | A random string of at least 32 characters, e.g. the output of `openssl rand -hex 40` |
| `PUBLIC_KEYSTATIC_GITHUB_APP_SLUG` | The app slug from step 1 |

Then **redeploy** (Deployments → ⋯ → Redeploy). The `PUBLIC_` value is built into the page, so a redeploy is required.

Alternative: run locally with `PUBLIC_KEYSTATIC_STORAGE=github` in `.env`, open `http://127.0.0.1:4321/keystatic`
and use Keystatic's "Create GitHub App" wizard. It writes the same four values into `.env`; copy them to Vercel.
Never commit `.env`.

## 3. Give the client access

1. The client creates a free GitHub account.
2. Repo → **Settings → Collaborators → Add people** → their username → role **Write**.
3. They accept the email invite, open `https://www.virendrasingh.in/virendrast_editor` and sign in.

Send them `docs/blog-editor-guide.md`.

## 4. Check it works

1. Open `https://www.virendrasingh.in/virendrast_editor` → Sign in with GitHub.
2. Create a test post with **Draft** ticked → Create. A commit appears on `main` and Vercel deploys.
3. Delete the test post in the editor.

If sign-in fails with `redirect_uri_mismatch`, the callback URL in the GitHub App doesn't match the domain you used.

## Notes

- **Preview deployments** (`*.vercel.app`) can show the editor but GitHub sign-in only works on domains listed as callback URLs. Use the live domain.
- **If the repo moves** to the client's GitHub account: add `PUBLIC_KEYSTATIC_REPO=<owner>/<repo>` in Vercel, create the GitHub App under the new owner, update the four variables, redeploy.
- **Locally**, `npm run dev` → `http://127.0.0.1:4321/virendrast_editor` saves straight to files on disk with no sign-in.
- **Cost:** Keystatic, GitHub and Vercel's Hobby plan are free. The editor runs as one small Vercel function; every page of the site is still static HTML.
