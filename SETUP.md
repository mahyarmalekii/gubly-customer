# Gubly portal: where things are

| What | Address (after deploy) | Who |
|---|---|---|
| Portal home + menu | `https://gubly-customer.web.app/` | you |
| **Client Inbox** (boards clients send) | `https://gubly-customer.web.app/admin` | you only (Google sign-in) |
| Link Maker (make a client's link) | `https://gubly-customer.web.app/Link Maker.dc` | you |
| Mood Board Studio (send to clients) | `https://gubly-customer.web.app/moodboard?name=…` | clients |

## One-time setup (about 10 minutes)

1. **Firestore**: Firebase console → project `gubly-customer` → *Build → Firestore Database → Create database* (production mode, region `eur3` or `europe-west3`).
2. **Google sign-in**: *Build → Authentication → Get started → Sign-in method → Google → Enable*.
3. **Deploy** from this folder on your computer:
   ```
   firebase deploy --only hosting,firestore:rules
   ```
4. Open `/admin`, sign in with your Google account and press **Make this account the owner**.
   Do this right after deploying: the first account to claim the inbox owns it, and nobody can change that afterwards (except you, by deleting `config/owner` in the Firestore console).

## How a board reaches you

Client presses **Send to Gubly** → the board is saved in Firestore (`moodboards` collection; full image in `moodboards/{id}/files/image`) → it appears instantly in `/admin` with a **New** badge.
If Firebase can't be reached, the client's browser downloads the picture and copies a summary instead, and asks them to send it by email/WhatsApp (optionally set `OWNER_EMAIL` / `OWNER_WHATSAPP` at the top of the script in `moodboard.html`).
