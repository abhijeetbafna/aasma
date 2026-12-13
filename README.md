# Aasma

A local-first task manager. Goals, tasks, timelines and habits live in your browser.
Sync stays off until you pair another device, and the data is encrypted before it leaves.

## What it does

- Nested tasks with their own start and end dates on one timeline.
- A today list, a board and a calendar over the same tasks.
- Habit tracking with a 30-day grid and streaks.
- Buckets and labels for grouping.
- A dashboard with completion rate, priorities and workload.
- Dark and light theme, 12/24-hour time and a timezone setting.
- An encrypted backup you can export at any time.

## Where the data lives

- Tasks and settings are stored in IndexedDB in the browser.
- The local account is a secp256k1 key. A password unlocks it, and a 24-word phrase restores it on a new device. There is no account server; the email is only a label.
- Paired devices sync through public Nostr relays with an Automerge document. The relay only sees ciphertext.

More in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/SECURITY.md](docs/SECURITY.md).

## Run it

Node 18 or newer.

```bash
git clone https://github.com/abhijeetbafna/aasma.git
cd aasma
npm install
npm run dev
```

Open http://localhost:5173. No environment variables are needed.

## Checks

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

## Layout

```text
src/
  components/   app shell, dialogs, board, calendar, habits
  lib/          local data layer, identity, sync, backups
  routes/       file-based routes
public/         favicon and app icons
supabase/       old schema, kept for reference; not used
```

## Docs

- [Architecture](docs/ARCHITECTURE.md)
- [Security](docs/SECURITY.md)
- [Device pairing](docs/DEVICE_PAIRING.md)
- [Cloud backup](docs/CLOUD_BACKUP.md)
- [Testing](docs/TESTING.md)

## License

MIT. See [LICENSE](LICENSE).
