# ProPoojaPaath design mock (pandit site and admin portal)

The clickable design mock for ProPoojaPaath: the pandit website and the admin portal. Everything
runs on made-up sample data; nothing talks to a server.

- Open the mock: https://akhilsoni0102.github.io/propoojapaath-design-mock/
- Pandit site: https://akhilsoni0102.github.io/propoojapaath-design-mock/pandit/
- Admin portal: https://akhilsoni0102.github.io/propoojapaath-design-mock/admin/

Add `?theme=dark` to a link for the dark theme.

## What is here

- `design-mock/`: the source (React 18, TypeScript, plain CSS, bundled with esbuild). The list of
  screens and their states is in `design-mock/SCREENS.md`.
- `docs/`: the built pages that GitHub Pages serves.

## Building

```sh
cd design-mock
npm install
npm run build
```

The build writes two static sites (`pandit-mock`, `admin-mock`) to `../mockups/`. Copy each into
`docs/pandit` and `docs/admin` to update the published pages.
