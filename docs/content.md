# Editing the site

All texts, photos, projects and colors are in two files:

- `content/config.json`: the theme, site details, sections, contacts and legal pages;
- `content/work.json`: the projects of the portfolio.

You can edit them in the admin panel or by hand. No code is involved either way.

## In the admin panel

1. Open `/admin` and sign in with your `LICENSE_KEY`.
2. Connect your repository: paste a GitHub access token and the address of the
   repository. The link "Generate token on GitHub" opens the right page.
3. Change what you need and press **Save Changes**. The panel makes a commit,
   and your hosting rebuilds the site.

### The access token

Use a fine-grained personal access token restricted to this repository, with
only Contents read/write and Metadata read. Set an expiration and rotate the
token; do not create a permanent token. The panel keeps it in `sessionStorage`,
so it is cleared when the browser tab/session ends, but JavaScript executing on
the same origin can still access it. Disconnect and revoke/rotate the token if
that browser or deployment may be compromised.

### What happens when you save

The panel validates the downloaded content and validates it again before every
commit using the same schemas as the production build. It commits only files that
actually changed. When both files change, it creates one Git tree and advances
the configured branch with one non-force update, so both files become visible in a
single commit or neither does. If a file or the branch changed remotely, the
panel reports a conflict and reloads instead of publishing a partial content
update.

A commit becomes public only after the hosting provider successfully rebuilds the
site.

## By hand

Edit `content/config.json`. The parts you will change first:

```json
{
  "theme": "dark-teal",
  "site": {
    "name": "Your Agency",
    "description": "What your agency does",
    "url": "https://example.com"
  },
  "contact": {
    "title": "Let's work together",
    "subtitle": "Tell us about your project",
    "email": "you@example.com",
    "buttonText": "Send an email"
  }
}
```

Keep the other required fields from the supplied file when editing it manually.

Edit `content/work.json` to update your portfolio projects.

Run `npm run content:validate` before you push: it names the exact place of a
mistake. After a push to GitHub, Vercel rebuilds the site by itself.

## Themes

Supported themes are `dark-teal`, `dark-amber`, `light-slate`, and `light-rose`.
The color of the main button is set separately, in `site.colors`.

## Images

**All images in this template are configured by URL (link).** Paste an HTTPS
direct image link into the relevant field in the admin panel or in the JSON
files, for example the hero background, the site logo, the OG image, and each
portfolio project image.

```json
{
  "hero": { "backgroundImage": "https://i.imgur.com/your-image.png" },
  "site": { "logo": "https://example.com/logo.png", "ogImage": "https://example.com/og.png" }
}
```

> **Tip:** Use a direct link that ends in `.png`, `.jpg`, `.webp`, etc.
> (e.g. from Imgur, Cloudinary, or your own CDN). Avoid page links that only
> *display* an image: they won't render.

If you prefer to commit image files to your repo, drop them into the `public/`
folder and reference them with a path starting from the root, e.g.
`/images/my-photo.jpg`. The recommended approach is still to use a direct URL
link.

The content schemas reject executable or insecure URL schemes. Images must use
HTTPS or a root-relative path; section links may use HTTPS, `mailto:`, `tel:`, a
root-relative path, or an in-page `#` anchor.

## Legal pages

The included privacy and terms pages contain explicit starter placeholders, not
business or legal advice. Replace and review them for your agency, enabled
providers, operating countries, and actual practices before publishing the site.
