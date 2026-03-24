# NamePeople Study

A minimalist web app for testing how many people participants can name. Uses Wikipedia/Wikidata APIs for name lookup and Firebase Firestore for storing results.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a Firebase project at [Firebase Console](https://console.firebase.google.com/).

3. Copy `.env.example` to `.env` and fill in your Firebase config:
   ```bash
   cp .env.example .env
   ```

4. Update `.firebaserc` with your Firebase project ID (replace `your-project-id`).

5. Deploy Firestore rules:
   ```bash
   npx firebase deploy --only firestore
   ```

## Development

```bash
npm run dev
```

## Build

```bash
npm run build
```

## Deploy to Firebase Hosting

```bash
npm run build
npx firebase deploy --only hosting
```

Or use the deploy script:

```bash
npm run deploy
```
