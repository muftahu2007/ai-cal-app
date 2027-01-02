# AI Cal Track

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Configure environment variables

   Create a `.env` file in the project root and add your Clerk Publishable Key from the [Clerk Dashboard](https://dashboard.clerk.com/) (**API Keys** page, and enable **Native API** under **Native applications**):

   ```text
   EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_key_here
   ```

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:5fec7633e850707a15cc4c1997adce475d9209da9cbc7b991c7e827f26de1590 -->

   Set `EXPO_PUBLIC_FIREBASE_PROJECT_ID` in the same file. Profile sync calls the
   `syncProfile` HTTPS function in `us-central1` for that project.

3. Configure profile sync once per Firebase project with Firestore enabled.
   Use Node 22 and the Firebase CLI. Select the project with `firebase use <project-id>`.
   Enter the matching Clerk application's secret at the prompt; keep it out of the app.

   ```bash
   npm ci --prefix functions
   firebase functions:secrets:set CLERK_SECRET_KEY
   firebase deploy --only firestore:rules,functions:syncProfile
   ```

   The function uses its runtime identity for Firestore transactions. Grant it
   Firestore data access. The included rules deny all client access; reconcile
   any unrelated collection rules before deploying to a shared database.

4. Start the app

<!-- /coderabbit-ai-generated:v1 -->

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **src/app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
