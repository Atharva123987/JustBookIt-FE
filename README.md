# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Environments and the AI-layer URL

The app picks the AI layer it talks to in this order:

1. `EXPO_PUBLIC_API_URL`: a build-time environment variable. `expo export` and EAS inline it into the bundle, so it must be set when the build runs.
2. `app.json` → `expo.extra.apiUrl` (`https://movie-booking-ai-agent.vercel.app`), used in production builds (`!__DEV__`).
3. In development (`__DEV__`), the AI layer running on your machine on port 3000, auto-detected from the Expo host (`localhost` on iOS simulators, `10.0.2.2` on the Android emulator).

A trailing slash on the URL is fine; it is stripped automatically.

| Target | How it is set | AI-layer URL used |
| --- | --- | --- |
| Production web (Vercel project on `main`) | No env var | `app.json` `extra.apiUrl` |
| UAT web (Vercel project with Production Branch `uat`) | Set `EXPO_PUBLIC_API_URL` to the UAT AI-layer URL in the Vercel project's environment variables (build-time) | The UAT AI layer |
| Native production | `eas build --profile production` (channel `production`) | `app.json` `extra.apiUrl` |
| Native UAT | `eas build --profile uat` (channel `uat`) | `EXPO_PUBLIC_API_URL` from `eas.json`: `https://justbookit-ai-uat.vercel.app` (placeholder, confirm the real URL before building) |
| Local dev | `npx expo start` | Local AI layer on port 3000; optionally set `EXPO_PUBLIC_API_URL` in `.env.local` to override |

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
