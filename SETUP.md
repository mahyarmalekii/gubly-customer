# Gubly portal: where things are

Everything runs on **Vercel**: the pages, two small API functions (`api/boards.js`, `api/clients.js`)
and a **Vercel Blob** store (`gubly-boards`) that holds the boards and client links.
There is nothing to set up: the store is already connected to the project (its key is the project's
`BLOB_READ_WRITE_TOKEN` environment variable, added automatically).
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

Nobody signs in: you open `/admin`, clients open their `/c/<id>` link.
Anyone who knows the `/admin` address can see and manage the boards, so keep it to yourself.

## How a board reaches you

While a client works, their board saves itself to your panel a few seconds after each change and shows as
**Still working** (with a green "working now" dot while they're active). The panel refreshes itself every 5 seconds.
Client presses **Send to Gubly** → the board and its full image are saved → it appears in `/admin` with a **New** badge:
packages, payment plan, slogan, tone of voice, du/Sie, colours, palette, picks and their message.

You can see the stored files in the Vercel dashboard → **Storage** → `gubly-boards`.
