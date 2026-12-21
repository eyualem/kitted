// KITTED_NO_APPLE_SIGNIN=1 only (app.config.ts, eas.json "production-no-signin"): takes Sign in with Apple out of the
// generated entitlements. expo-apple-authentication's own plugin is applied automatically whenever the package is
// installed, after the app's plugins, so the key is removed in a finalized mod, which runs after every other mod.
// For a TestFlight build whose App Store profile predates the capability (Dec 21). Never for an App Store release.
const fs = require('fs');
const path = require('path');
const { withFinalizedMod } = require('expo/config-plugins');
const plist = require('@expo/plist').default;

const KEY = 'com.apple.developer.applesignin';

module.exports = function withoutAppleSignIn(config) {
  return withFinalizedMod(config, [
    'ios',
    async (cfg) => {
      const root = cfg.modRequest.platformProjectRoot;
      for (const dir of fs.readdirSync(root)) {
        const folder = path.join(root, dir);
        if (!fs.statSync(folder).isDirectory()) continue;
        for (const file of fs.readdirSync(folder).filter((f) => f.endsWith('.entitlements'))) {
          const full = path.join(folder, file);
          const data = plist.parse(fs.readFileSync(full, 'utf8'));
          if (!(KEY in data)) continue;
          delete data[KEY];
          fs.writeFileSync(full, plist.build(data));
        }
      }
      return cfg;
    },
  ]);
};
