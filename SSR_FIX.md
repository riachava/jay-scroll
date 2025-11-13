# SSR (Server-Side Rendering) Fix

## Problem

When running `npm run dev`, you encountered this error:

```
ReferenceError: window is not defined
    at init (/Users/ria/dev/jay-scroll/node_modules/phaser/src/device/OS.js:153:9)
```

## Root Cause

Phaser.js is a browser-only library that requires the `window` object. SvelteKit performs Server-Side Rendering (SSR) by default, which means code runs in Node.js during the build process where `window` doesn't exist.

## Solution Applied

### 1. Dynamic Import in GameContainer.svelte

Changed from static import:
```javascript
import { GameManager } from '../game/GameManager';
```

To dynamic import inside `onMount`:
```javascript
onMount(async () => {
  const { GameManager } = await import('../game/GameManager');
  // ... rest of code
});
```

This ensures Phaser is only loaded in the browser, never during SSR.

### 2. Disabled SSR for Game Page

Created `src/routes/+page.js`:
```javascript
export const ssr = false;
```

This tells SvelteKit to skip server-side rendering for the home/game page entirely.

## Result

✅ The error is now fixed!
✅ Build completes successfully
✅ Dev server should start without errors
✅ Game only loads in the browser where it belongs

## Testing

Run the development server:
```bash
npm run dev
```

Then navigate to:
- `http://localhost:5173/` - Home/Game page (SSR disabled)
- `http://localhost:5173/gallery` - Image Gallery (SSR enabled)
- `http://localhost:5173/editor` - Level Editor (SSR enabled)

All pages should load without errors!

## Why This Approach?

1. **Dynamic Import**: Best practice for browser-only libraries
2. **Minimal Impact**: Other pages still benefit from SSR
3. **Type Safety**: TypeScript still works correctly
4. **Performance**: Code-splitting means Phaser only loads when needed

## If You Still See Errors

If you encounter SSR errors in other components:

1. Check if they import Phaser or GameManager
2. Use dynamic imports in `onMount()` hook
3. Add `export const ssr = false;` to the route's `+page.js`
4. Ensure localStorage/window access is wrapped in `if (typeof window !== 'undefined')`

## Additional Notes

- The gallery and editor pages still use SSR for better SEO and initial load
- Only the game page disables SSR since it heavily relies on browser APIs
- LocalStorage operations in services already have SSR guards built-in

