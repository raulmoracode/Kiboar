# Brand

`kiboar-icon.svg` is the square mark: the Kiboar keyboard from the web, with the
lime word on the home row. It is the Kiboar Studio application icon and the mark
at the top of the main README.

The icon is a source asset. The PNG, ICNS and ICO files in
`software/app/src-tauri/icons/` are generated from it; do not edit them by hand.
Regenerate them from the repository root:

```bash
pnpm --filter @kiboar/studio tauri icon ../../brand/kiboar-icon.svg
```

The command also writes `software/app/src-tauri/icons/android/` and
`software/app/src-tauri/icons/ios/`. Studio is a desktop application, so remove
those two directories after generating.

The old hand-drawn wordmark is `logo.svg`; it is kept for reference.
