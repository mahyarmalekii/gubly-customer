# Gubly portal: where things are

The site runs on **Vercel** (hosting) and **Firebase** (database + your Google sign-in).
`DOMAIN` below = `gubly-customer.vercel.app` (Vercel project `gubly-customer`; the live site updates whenever changes land on `main`).

| What | Address | Who |
|---|---|---|
| **Your admin panel** (boards + clients) | `https://DOMAIN/admin` (also `https://DOMAIN/`) | you (no sign-in; keep the address to yourself) |
| **A client's studio** | `https://DOMAIN/c/<client-id>` (copy it from Admin → Clients) | that client |
| Portal menu | `https://DOMAIN/index` | you |

## Make a link for a client

Admin → **Clients** → **+ New client** → business name, contact first name, type, language,
a personal note, optional starting colours, and which packages they may choose → **Create client & link** → **Copy link**.
Edit any time; the client sees changes next time they open the link. Deleting a client makes their link stop working.

## One-time Firebase setup (about 3 minutes, no sign-in needed anywhere)

1. **Firestore**: Firebase console → project `gubly-customer` → *Build → Firestore Database → Create database*
   (production mode, region `eur3` or `europe-west3`).
2. **Rules**: in Firestore, open the **Rules** tab, replace everything with the contents of `firestore.rules`
   from this repo, and press **Publish**. (Or, from this folder: `firebase deploy --only firestore:rules`.)

That's it. Nobody signs in: you open `/admin`, clients open their `/c/<id>` link.
Anyone who knows the `/admin` address can see and manage the boards, so keep it to yourself.

## How a board reaches you

While a client works, their board saves itself to your panel a few seconds after each change and shows as
**Still working** (with a green "working now" dot while they're active).
Client presses **Send to Gubly** → the board is saved in Firestore (`moodboards`; full image in `moodboards/{id}/files/image`)
→ it appears instantly in `/admin` with a **New** badge: packages, payment plan, slogan, tone of voice, du/Sie, colours, palette, picks and their message.
