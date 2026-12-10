# Moral Twin

Meet your moral twin in this room.

Answer 12 moral dilemmas and find your spot on a map of the room. Your moral twin is the player closest to you, and your moral opposite is the furthest away. Five philosophers fill the map while the first players arrive.

[Play Moral Twin](https://pull-the-lever-eight.vercel.app)

## How it works

The game uses Next.js App Router, TypeScript and Tailwind CSS on Vercel. Instrument Serif and Inter are served with the app. Answers stay on the phone as you play. After the first online load caches the game, you can finish offline and retry the room save from your result.

| Supabase feature | What it does |
| --- | --- |
| Auth | Gives each player an anonymous session. After saving a result, choose **Play again** to give the next person on the same phone their own map entry. |
| Database | Stores positions, answers and profiles. Row-level security controls profile visibility and player writes. A view counts answers for the room split. |
| Realtime | Updates the landing and result maps when players arrive or their profiles change. A ten-second poll keeps the room current if the connection drops. |
| Storage | Holds the optional 96 × 96 one-bit avatar. The browser crops and dithers the photo before upload. Hiding the profile removes the stored avatar. |

## Project the room

Open [the live map](https://pull-the-lever-eight.vercel.app/live) on the projector. Its join link takes phones to the game. Use [initials-only mode](https://pull-the-lever-eight.vercel.app/live?photos=0) to keep selfies off the big screen.

## Run locally

Install dependencies with `npm ci`, then run `npm run dev`. For the production build, run `npm run build` followed by `npm start`. The production build includes the offline service worker.

For a connected room, apply the SQL migrations in `supabase/migrations` in order. Enable anonymous sign-ins and set the anonymous limit to 500 per hour per IP for a shared venue Wi-Fi network. Set these two public variables in `.env.local` for development and in Vercel Production before deploying.

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | The Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | The project's publishable API key |

With the variables omitted, the local game and philosopher matches still work. The questions and their reporting links are in [the question bank](lib/questions.ts). The military-contract reveal can also be checked in the [syndicated NPR report](https://www.wbur.org/npr/nx-s1-5727847/anthropic-defense-hegseth-ai-weapons-surveillance).

### Optional Google save

Set `NEXT_PUBLIC_GOOGLE_AUTH=true` before building to show Google save on a synced result and Google sign-in on the landing page. In Supabase Auth, enable the Google provider and manual identity linking, configure the provider credentials, and allow redirects to the production result page (`/me` and `/me?restore=1`). Use the Supabase callback URL in the Google OAuth client. Linking keeps the same player ID. Returning players can load their saved answers and profile on another phone.

See [Supabase identity linking](https://supabase.com/docs/guides/auth/auth-identity-linking).
