# Sailesh Mallick — Advisory Website

A single-file, dependency-free landing page for **Sailesh Mallick**, advising business
owners on AI, tech, brand, and growth. Book an advisory session via a short diagnostic
quiz that hands off to a calendar link, WhatsApp, or email.

Everything ships in one self-contained `index.html` — inline CSS and JS, an inline SVG
logo, and web fonts from Google Fonts. No build step is required to deploy.

## Structure

```
.
├── index.html      # the entire site — CSS + compiled JS inlined
├── src/
│   └── main.ts     # TypeScript source of truth for the interaction layer
├── package.json    # typecheck + local-serve scripts
├── tsconfig.json   # strict, ES2019 (matches the inlined output)
├── LICENSE
└── README.md
```

### About the inline JS

`src/main.ts` is the source of truth for the interaction layer (parallax, scroll
reveals, the diagnostic quiz, and the cinematic panel). Its compiled output is pasted
into the `<script>` block at the bottom of `index.html`. If you change `main.ts`,
recompile and re-inline:

```bash
npx tsc            # emits src/main.js
# copy the contents of src/main.js into the <script> block in index.html
```

`npm run typecheck` validates the TypeScript without emitting anything.

## Run locally

Any static server works. With Python:

```bash
npm run serve       # serves on http://localhost:4321
```

or open `index.html` directly in a browser.

## Configure booking

Open `index.html`, find the `BOOKING` object near the top of the `<script>` block,
and fill in your links:

```js
const BOOKING = {
  calendly: "",  // e.g. "https://calendly.com/you/advisory"
  whatsapp: "",  // digits only, country code first, e.g. "919812345678"
  email: "saileshmallick@gmail.com",
};
```

Mirror the same values in `src/main.ts` to keep the source in sync. Until `calendly`
and `whatsapp` are set, the quiz ends with a working email button that carries the
visitor's answers.

## Deploy to GitHub Pages

1. Create a repo and push this folder.
2. In **Settings → Pages**, set **Source** to *Deploy from a branch*, branch `main`,
   folder `/ (root)`.
3. The site publishes at `https://<username>.github.io/<repo>/` within a minute.

For a user/organization site, name the repo `<username>.github.io` and it publishes at
the root domain. No workflow or build is needed — GitHub serves `index.html` directly.

## License

All rights reserved — see [LICENSE](LICENSE).
