# Photo Chihab

Website of Photo Chihab, a photography studio in Casablanca. Live at <https://photo-chihab.ashrafchihab.com>.

Next.js 16 (App Router), React 19, Tailwind CSS 4, TypeScript. The build produces plain files (`out/`): no Node process runs on the hosting.

## Work on the site

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # site in out/, photos resized to WebP
npm run preview    # serves out/ with Apache and the real .htaccess, http://localhost:3110
npm run lint
npm run typecheck
npx playwright install chromium   # once, before the first test
npm test           # tests out/ on desktop and mobile, so build first
```

`npm run preview` and `npm test` need Apache: it comes with macOS; on Ubuntu, `apt install apache2`.

## Where things are

| What | Where |
|---|---|
| Name, phone, e-mail, social links | `src/lib/constants.ts` |
| All texts: services, FAQ, packages, cities, WhatsApp messages | `src/i18n/fr.tsx`, `ar.tsx`, `en.tsx` |
| Pages | `src/views/` |
| Logo, page-change lens, scroll animations | `src/components/ui/` and `src/app/globals.css` |
| Photos | `public/images/` (JPEG, 1920 px wide is enough) |
| Redirects, cache, security headers | `public/.htaccess` |
| Private client galleries | `public/galerie/` |

French is at the root (`/services`), Arabic under `/ar`, English under `/en`. The three text files must keep the same shape: the type check fails if one misses a line. To add a city, add it to `city.pages` in the three files and give it a photo in `src/views/City.tsx`.

Put a photo in `public/images/` and use it with `next/image`. The build creates the smaller versions. When you replace a photo, give it a new file name: browsers keep the old one for a week.

Every animation has a fallback for visitors who ask their device for less motion.

## Private client galleries

`/galerie/admin` is for the studio: create a client, add photos and videos, send the login and password, read the client's favourites. Clients log in at `/galerie`, watch, choose, and download files one by one or all in a ZIP. Videos are sent in 16 MB pieces (4 GB at most each); the original files are what clients download.

It is plain PHP (8.2+, with gd, exif and pdo_sqlite), the only part of the site that runs on the hosting. Photos, passwords (hashed) and choices are in `~/photo-chihab-private`, beside the website: deployments never touch it, and nothing in it can be opened directly. **There is no other copy: include that folder in the hosting's backups.**

To choose the owner's password, the first time or when it is lost, run this on the hosting. It prints a link that works once, for 24 hours:

```bash
php ~/photo-chihab/galerie/lib/jeton.php
```

Tests: `node tests/galerie.check.mjs`. Errors on the hosting: `~/photo-chihab-private/erreurs.log`.

Export photos in sRGB: colour profiles are not kept.

## Publishing

Push to `main`. `.github/workflows/deploy.yml` does the rest:

1. Lint, types, build and tests. If one fails, production is not touched.
2. The tested files are uploaded beside the website, then put online.
3. The live site is tested on desktop and mobile.
4. If that fails, the previous version comes back and the run is marked as failed.

Deployments run one at a time. On the hosting, `scripts/deploy-remote.sh` only replaces or removes files that an earlier release put there. The last releases are kept in `~/photo-chihab-releases`.

To test the rollback: Actions → Deploy → Run workflow, tick "Pretend the live check failed". The run ends in red and the site stays as it was.

To undo a version that passed its checks: `git revert <commit>`, then push.

### Hosting access

Stored in GitHub, Settings → Environments → `production`, never in this repository:
`N0C_SSH_KEY`, `N0C_KNOWN_HOSTS`, `N0C_SSH_HOST`, `N0C_SSH_PORT`, `N0C_SSH_USER`, `N0C_DOCROOT` (full path of the subdomain's folder).

Deployment is on when the repository variable `DEPLOY_ENABLED` is `true`.
