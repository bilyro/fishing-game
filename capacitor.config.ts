import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.dockside.game',
  appName: 'Dockside',
  // A dedicated copy, not the repo root: pointing webDir at "." would make
  // `cap sync` bundle node_modules/, .git/, openspec/, and every .ts source
  // file into the shipped app. `npm run cap:copy` (sync-web.js) populates
  // this from the real build output (index.html, js/game.js, assets/) —
  // see package.json.
  webDir: 'www'
};

export default config;
