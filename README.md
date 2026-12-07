# Cloud.gov Pages demo

A small Astro website that shows its GitHub repository, branch, commit, and Node.js version.

## Run locally

Install [Node.js 24 LTS](https://nodejs.org/), then run these commands in the project folder:

```sh
npm ci
npm run dev
```

Open the local URL printed in your terminal. Edit `src/pages/index.astro` to change the page or `src/styles/global.css` to change its styles.

## Try a visible demo change

Near the top of `src/pages/index.astro`, change:

```js
const showBackgroundPattern = false;
```

to `true`. This turns on a subtle, light-gray tiled Pages background. Commit the change to your demo branch, inspect the Pages build logs, and open its preview to compare with the original. Change it back to `false` to turn it off.

## Test and build

```sh
npm test
npm run build
npm run preview
```

The build creates the website in `_site`. Open the preview URL printed in your terminal to check it.
