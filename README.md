# Vishal Prajapati, portfolio

One portfolio with three looks. Visitors switch between them from the control in the top right corner.

| View | URL | What it is |
|---|---|---|
| Lamp | `/` | A desk lamp on the moon that lights up whichever link you point at |
| Tin | `/tin` | Projects as tickets that spill out of a sardine tin |
| Game | `/game` | A breakout game where the bricks are the letters of the page |

## Run it

```bash
npm install
npm run dev
```

`npm run lint` checks the code and `npm run build` makes the production build.

## Settings

Copy `.env.example` to `.env`:

- `NEXT_PUBLIC_SITE_URL`: your live domain. Canonical links, the sitemap and share images use it. On Vercel it falls back to the production domain.
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`: needed for the contact form to send email.

## Where to edit

- `src/data/profile.js`: the facts used by the Lamp and Tin views, the structured data and `/llms.txt`
- `src/components/game/levels.js`: the shorter text used by the Game view
- `src/components/{lamp,tin,game}`: one folder per view

`/tin` and `/game` use `/` as their canonical URL, because all three show the same content.
