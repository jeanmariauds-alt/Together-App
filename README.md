# Together

[Español](README.es.md)

A private space for two people who are apart: real-time games, questions, co-op mysteries, stories, chat and date nights. It runs in the phone's browser, with no accounts to create, and can be wrapped as an Android app with Capacitor.

**Status:** early stage (0.8.0), built by one person. The interface and content are in Spanish.

## What's inside

- **Games and questions** for couples, plus trivia, memory and word challenges
- **Co-op mysteries** where each person sees only half of the evidence
- **Arcade:** turn-based pool, a bomb-defusal game (one sees the device, the other the manual) and a two-player maze
- **Creative:** a shared live canvas, colouring together and guessing games
- **Romance:** sealed letters, a time capsule, shared memories and countdowns
- Private chat, reactions, shared timer, light and dark modes

## Parts you may want to reuse

- **Deterministic physics for turn-based games** (pool): only the player's shot is sent. Tested by `tests/fisica-billar.mjs`.
- **A co-op mystery format with a validator** that detects cases that can't be finished. See `docs/COMO-HACER-UN-MISTERIO.md` (Spanish) and `tests/validar-caso.mjs`.
- **Supabase realtime with row-level security** for two-person rooms, including answers that stay hidden until both people reply. See `supabase/schema.sql`.

## Run your own copy

You need Node 20+ and a free [Supabase](https://supabase.com) project.

1. In Supabase, open **SQL Editor** and run all of `supabase/schema.sql`.
2. In the **Authentication** provider settings, turn on **Allow anonymous sign-ins**.
3. Put your project URL and **publishable** key in `public/config.js`. Never use the `secret` or `service_role` key.
4. Then run:

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # creates dist/, ready for any static host
```

For Android, set your own site's address in `capacitor.config.json`. Capacitor's Android project isn't included; create it with `npx cap add android`.

## Tests

```bash
npm test
```

This runs the checks that need no database. The two-phone browser tests need a local Postgres and PostgREST; see `tests/PRUEBAS.md`.

## Contributing

Issues and pull requests are welcome, in English or Spanish.

## License

MIT, see [LICENSE](LICENSE). The illustrations and photos in `public/caso`, `public/ev` and `public/color` are AI-generated.
