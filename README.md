# Website for an agency or a freelancer, without a database

A one-page website with your services, your work and your contacts. You change the texts, photos, projects and colors in the admin panel. It needs only one setting to start: your license key.

**[Live demo](https://super-lite-template.vercel.app)** (without the admin panel) · **[Get this website](https://www.ownyourwebsite.app/websites/super-simple-website)** · **[Setup guide](https://www.ownyourwebsite.app/help)**

<p>
  <img src="docs/images/home.jpg" width="49%" alt="First screen with a photo, a heading and a button">
  <img src="docs/images/portfolio.jpg" width="49%" alt="Portfolio: projects with photos and categories">
  <img src="docs/images/admin-theme.png" width="49%" alt="Admin panel: choosing a color theme and editing the site details">
  <img src="docs/images/admin-portfolio.png" width="49%" alt="Admin panel: editing the projects">
</p>

*Top: what visitors see, in two of the four themes. Bottom: the admin panel. The studio and its projects are invented.*

## What it does

- **Everything on one page.** First screen, services, about, portfolio and contacts.
- **Edit without code.** Change any section in the admin panel and press Save. The site rebuilds itself and shows the new version.
- **Four color themes.** Pick one in the admin panel, two dark and two light.
- **Easy to reach you.** An email button and, if you add a number, a WhatsApp button with a ready first message.
- **Legal pages.** Privacy policy and terms with sample texts to replace, and a cookie notice.
- **Little to look after.** No database and no other services to set up: all content is two small files in your own repository.

<p>
  <img src="docs/images/theme-dark-teal.png" width="24%" alt="Dark Teal theme">
  <img src="docs/images/theme-dark-amber.png" width="24%" alt="Dark Amber theme">
  <img src="docs/images/theme-light-slate.png" width="24%" alt="Light Slate theme">
  <img src="docs/images/theme-light-rose.png" width="24%" alt="Light Rose theme">
</p>

*The same page in the four themes: Dark Teal, Dark Amber, Light Slate, Light Rose.*

## Getting started

1. [Buy a license](https://www.ownyourwebsite.app/websites/super-simple-website). The key arrives by email.
2. Follow the [deployment guide](https://www.ownyourwebsite.app/docs/deploy?project=agency) and add the key as `LICENSE_KEY`.
3. Open `/admin`, sign in with the same key, connect your GitHub repository and replace the sample texts: [how to edit the site](docs/content.md).

Need another design or extra features? [Order a custom version](https://www.ownyourwebsite.app/custom-order).

## Under the hood

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, JSON Schema (Ajv), GitHub API.

- **Content lives in git.** Every edit is a commit, so you can see what changed and go back to any earlier version.
- **All or nothing.** The admin panel saves both content files in one commit. If somebody changed them in the meantime, it reports a conflict and overwrites nothing.
- **Broken content does not get published.** The same schemas check the files in the browser before a commit and again before every build.
- **Your GitHub token stays with you.** The browser keeps it until the tab is closed and sends it only to GitHub, never to the server of the site.
- **14 tests** run on every push, together with type checks, lint and a production build.

## Documentation

[Editing the site](docs/content.md) · [Deployment](docs/deployment.md)

## License and support

The code is open to read, but it is not open source: a website that uses it needs a license. One license covers one website. See [LICENSE](LICENSE).

Questions: [contact form](https://www.ownyourwebsite.app/contact) or [support@ownyourwebsite.app](mailto:support@ownyourwebsite.app).
