# Gubly portal: where things are

The site runs on **Vercel** (hosting) and **Firebase** (database + your Google sign-in).
`DOMAIN` below = `gubly-customer-test11-6fb1.vercel.app` (Vercel project `gubly-customer`; every push to the connected branch redeploys).

| What | Address | Who |
|---|---|---|
| **Your admin panel** (boards + clients) | `https://DOMAIN/admin` (also `https://DOMAIN/`) | you only (Google sign-in) |
| **A client's studio** | `https://DOMAIN/c/<client-id>` (copy it from Admin → Clients) | that client |
| Portal menu | `https://DOMAIN/index` | you |

## Make a link for a client

Admin → **Clients** → **+ New client** → business name, contact first name, type, language,
a personal note, optional starting colours, and which packages they may choose → **Create client & link** → **Copy link**.
Edit any time; the client sees changes next time they open the link. Deleting a client makes their link stop working.

## One-time Firebase setup (about 10 minutes)

1. **Firestore**: Firebase console → project `gubly-customer` → *Build → Firestore Database → Create database* (production mode, region `eur3` or `europe-west3`).
2. **Google sign-in**: *Build → Authentication → Get started → Sign-in method → Google → Enable*.
3. **Allow your Vercel domain**: *Authentication → Settings → Authorized domains → Add domain* → `DOMAIN`.
4. **Web config**: *Project settings → General → Your apps → Web app (</>)* → copy the `firebaseConfig` object into
   `firebase-config.js` (replace `null`). This config is public by design; the security rules protect your data.
5. **Security rules**, from this folder on your computer:
   ```
   firebase deploy --only firestore:rules
   ```
6. Open `/admin`, sign in with Google and press **Make this account the owner**.
   Do this right after setup: the first account to claim the inbox owns it, and nobody can change that afterwards
   (except you, by deleting `config/owner` in the Firestore console).

Until step 4 is done the admin page shows sample data and the studio falls back to "download + send by email".

## How a board reaches you

Client presses **Send to Gubly** → the board is saved in Firestore (`moodboards`; full image in `moodboards/{id}/files/image`)
→ it appears instantly in `/admin` with a **New** badge: packages, payment plan, slogan, tone of voice, du/Sie, colours, palette, picks and their message.
