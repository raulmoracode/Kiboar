# @kiboar/vite-config

The Vite setup shared by the Kiboar React apps: the React plugin, the Tailwind
plugin and the strict dev/preview ports. It exists so `web` and the storefront do
not repeat the same plugin wiring or depend on the plugins directly.

## Usage

```ts
import { kiboarViteConfig } from "@kiboar/vite-config";

export default kiboarViteConfig({ port: 3000 });
```

The storefront also sets the deployed base path. It reads `.env` values with
Vite's `loadEnv`, because `process.env` does not include them in a config file:

```ts
import { loadEnv } from "vite";

export default ({ mode }: { mode: string }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return kiboarViteConfig({
    port: 3001,
    base: env.VITE_BASE_PATH ?? "/",
  });
};
```

Studio adds its Tauri overrides without repeating the plugins:

```ts
export default kiboarViteConfig({
  port: 1420,
  clearScreen: false,
  server: { watch: { ignored: ["**/src-tauri/**"] } },
});
```

## Boundaries

- The package exports the config; the app still owns its `vite` binary and its
  `index.html`, because Vite runs from the app root. `server`, `preview` and
  `clearScreen` accept per-app overrides for the Tauri shell.
- `vite` is a peer dependency: the app decides the Vite version and the package
  does not install a second copy.
- React itself is not re-exported here. Each app declares `react` and
  `react-dom` with the catalog version; a wrapper would break hooks and produce
  a second React copy.
