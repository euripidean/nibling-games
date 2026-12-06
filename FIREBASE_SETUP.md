# Family leaderboard setup

The games still work without Firebase. To enable shared scores:

1. In Firebase Authentication, enable Email/Password and create the family user.
2. Create a Firestore database in production mode. In Firestore's Rules tab, copy
   `firestore.rules`, replace `REPLACE_WITH_FAMILY_USER_UID` with the family
   user's UID from Authentication, and publish the rules. Until the rules are
   published, the leaderboard cannot read or save scores. The template's
   placeholder denies all actual users.
3. For local development, create `.env.local` with the Firebase web app's
   configuration:

   ```text
   VITE_FIREBASE_API_KEY=your_web_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_APP_ID=your_app_id
   ```

   Restart Vite after changing the file. `.env.local` is ignored by Git.
4. For GitHub Pages, add the same four values under repository Settings >
   Secrets and variables > Actions > Variables. In Settings > Pages, select
   GitHub Actions as the build source. Run the **Deploy Gamedeck** workflow
   manually from the Actions tab. Alternatively, if Pages is configured to
   deploy from the `gh-pages` branch instead, the existing `npm run deploy`
   command deploys a local build using `.env.local`.

The web configuration is included in the public site, even when supplied as
GitHub variables or secrets. Never put the family password or a Firebase
service-account private key in these variables or in the repository. Security
depends on the published Firestore rules, not on hiding the web configuration.
Only the designated family UID can read or write leaderboard records. The
rules validate record shape and basic score bounds, but cannot prove that a
score was earned through gameplay.

On the home page, sign in and choose Dylan or Theo before entering a game.
Changing players resets in-progress games. The score for Tetris, Titanic Quiz
and Reef Swim is recorded when the game ends; Peter Rabbit is recorded after
each level. Timed Jigsaw records the fastest time per actual piece count;
different pictures are compared within that count. Relaxed puzzles are not
scored. Existing anonymous device-only records remain separate.

If a score cannot be saved, it is queued on the device and a retry notice is
shown. Sign in with the same family account and retry; clearing browser data
will also clear unsent scores.
