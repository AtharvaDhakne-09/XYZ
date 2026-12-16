# Google Forms Integration — Setup Guide

The membership system works **without** Google (applications are collected on
`/join` and stored server-side, visible only in Admin → Membership →
Applications). Connecting a Google account additionally mirrors the published
questions into a Google Form owned by the club account.

## How it works

1. **Admin → Membership** builds questions (draft). **Publish** makes them the
   live website form.
2. **Admin → Integrations** connects the club Google account via OAuth 2.0
   (server-side, scopes: `forms.body`, `forms.responses.readonly`).
3. The admin pastes the **Google Form ID** and the **published form URL**.
4. **Sync published form to Google** replaces the Google Form's questions with
   the published website questions via the Google Forms API `batchUpdate`.
5. The public `/join` page then **embeds that Google Form**, so responses are
   stored directly in the club's Google account. (The Forms API cannot submit
   responses programmatically — the published Google Form is the submission
   destination, by design.)

Secrets (`GOOGLE_CLIENT_SECRET`, refresh tokens) live only in server
environment variables / `data/google-token.json` (gitignored). They are never
exposed to frontend code.

## One-time setup (club admin)

### 1. Google Cloud project

1. Go to [console.cloud.google.com](https://console.cloud.google.com) signed in
   as the **club Google account**.
2. Create/select a project (e.g. "ATOM Robotics Club").
3. **APIs & Services → Library → enable "Google Forms API"**.
4. **APIs & Services → OAuth consent screen**: choose External, fill app name
   (e.g. "ATOM Robotics Club Website"), support email, and add yourself/the
   club account as a test user.
5. **APIs & Services → Credentials → Create credentials → OAuth client ID →
   Web application**. Add this authorized redirect URI:
   - Local: `http://localhost:3000/api/integrations/google/callback`
   - Production: `https://YOUR-DOMAIN/api/integrations/google/callback`

### 2. Server environment

Copy `.env.example` to `.env.local` (local) or set these in your hosting
provider's environment settings (production):

```
GOOGLE_CLIENT_ID=...apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=...
GOOGLE_REDIRECT_URI=https://YOUR-DOMAIN/api/integrations/google/callback
```

Restart the server after changing env vars.

### 3. Create the Google Form

1. Go to [forms.google.com](https://forms.google.com) as the club account and
   create a blank form (name it e.g. "ATOM Robotics Club — Membership").
2. Copy the **Form ID** from the URL (`/forms/d/<FORM_ID>/edit`).
3. Click **Send → link icon**, copy the published link
   (`https://docs.google.com/forms/d/e/<ID>/viewform`).

### 4. Connect + sync on the website

1. Open **Admin → Integrations**.
2. Paste the Form ID and published URL, click **Save settings**.
3. Click **Connect Google Account** and approve with the club account.
4. Go to **Admin → Membership**, finalize questions, click **Publish form**.
5. Back in **Integrations**, click **Sync published form to Google**.
6. Verify on `/join` — the embedded Google Form should now mirror your
   questions and collect responses into the club account.

## Notes

- Sync replaces all questions in the target Google Form with the published
  website questions. Re-run sync after every publish if you keep Google as the
  submission destination.
- Email/phone questions map to short-text questions in Google Forms (the API
  has no dedicated email/phone types).
- To disconnect, use **Disconnect Google Account** in Admin → Integrations
  (also revoke access at myaccount.google.com/permissions for full removal).
- Without credentials, the Integrations tab honestly reports "Not connected"
  and the website form remains fully functional.
