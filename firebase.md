# Firebase + LinkedIn Authentication Setup Guide

This guide walks you through setting up LinkedIn authentication with Firebase using a **custom backend approach** (required due to Firebase OIDC incompatibility with LinkedIn).

> ⚠️ **Important**: Firebase's built-in OIDC provider does NOT work with LinkedIn due to URL format incompatibility. LinkedIn hosts its OpenID configuration at a non-standard path that Firebase cannot discover automatically. This guide uses a custom implementation instead.

---

## Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Create a project"** (or select an existing one)
3. Enter a project name (e.g., `linkedin-auth-demo`)
4. Disable Google Analytics (optional for this demo)
5. Click **"Create project"**

---

## Step 2: Enable Authentication in Firebase

1. In your Firebase project, go to **Build → Authentication**
2. Click **"Get started"**
3. You don't need to add any providers - we'll use Custom Tokens

---

## Step 3: Create a LinkedIn App

1. Go to [LinkedIn Developers](https://www.linkedin.com/developers/)
2. Click **"Create app"**
3. Fill in the details:
   - **App name**: `Firebase Auth Demo` (or any name)
   - **LinkedIn Page**: Select or create a company page
   - **Privacy policy URL**: `https://example.com/privacy` (for testing)
   - **App logo**: Upload any logo
4. Click **"Create app"**

### Configure LinkedIn App Products

1. In your LinkedIn app, go to the **Products** tab
2. Request access to **"Sign In with LinkedIn using OpenID Connect"**
3. Wait for approval (usually instant for this product)

### Get LinkedIn Credentials

1. Go to the **Auth** tab in your LinkedIn app
2. Note down:
   - **Client ID**
   - **Client Secret** (click "eye" icon to reveal)

### Add OAuth 2.0 Redirect URL

In the **Auth** tab, under **"OAuth 2.0 settings"**:

1. Add the following redirect URL for development:
   ```
   http://localhost:3000/api/auth/linkedin/callback
   ```

2. For production, also add:
   ```
   https://your-domain.com/api/auth/linkedin/callback
   ```

3. Click **"Update"** to save

---

## Step 4: Generate Firebase Admin SDK Private Key

1. In Firebase Console, click the **gear icon** → **Project settings**
2. Go to the **Service accounts** tab
3. Click **"Generate new private key"**
4. Save the downloaded JSON file securely (DO NOT commit to git!)
5. You'll need values from this file for environment variables

---

## Step 5: Get Firebase Web Config

1. In Firebase Console, click the **gear icon** → **Project settings**
2. Scroll down to **"Your apps"** section
3. Click **"Add app"** → Select **Web** (</> icon)
4. Register app with a nickname (e.g., `web-app`)
5. Copy the Firebase config object

---

## Step 6: Configure Environment Variables

Create a `.env.local` file in your project root:

```env
# Firebase Client Config (safe to expose)
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id

# Firebase Admin SDK (from downloaded JSON - keep secret!)
FIREBASE_ADMIN_PROJECT_ID=your-project-id
FIREBASE_ADMIN_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project-id.iam.gserviceaccount.com
FIREBASE_ADMIN_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY_HERE\n-----END PRIVATE KEY-----\n"

# LinkedIn OAuth
LINKEDIN_CLIENT_ID=your-linkedin-client-id
LINKEDIN_CLIENT_SECRET=your-linkedin-client-secret
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

> **Note**: For `FIREBASE_ADMIN_PRIVATE_KEY`, copy the entire private key from the JSON file including the `-----BEGIN PRIVATE KEY-----` and `-----END PRIVATE KEY-----` parts. Make sure to wrap it in double quotes and keep the `\n` characters.

---

## Step 7: Test the Implementation

1. Start your development server:
   ```bash
   npm run dev
   ```

2. Open `http://localhost:3000`
3. Click **"Login with LinkedIn"**
4. You'll be redirected to LinkedIn consent screen
5. After approval, you'll be redirected to `/dashboard`

---

## How It Works

Since Firebase OIDC doesn't work with LinkedIn, we use a custom flow:

1. **User clicks "Login with LinkedIn"** → Redirected to LinkedIn OAuth
2. **User approves** → LinkedIn redirects to our callback API route
3. **Callback API route**:
   - Exchanges authorization code for access token
   - Fetches user profile from LinkedIn
   - Creates/updates user in Firebase Auth using Admin SDK
   - Generates a Firebase Custom Token
   - Redirects to frontend with the token
4. **Frontend** → Signs in with the custom token

```
┌─────────┐     ┌──────────┐     ┌──────────────┐     ┌──────────┐
│  User   │────▶│ LinkedIn │────▶│ Our API Route│────▶│ Firebase │
│ Browser │◀────│  OAuth   │◀────│  (callback)  │◀────│  Admin   │
└─────────┘     └──────────┘     └──────────────┘     └──────────┘
                                        │
                                        ▼
                                 Custom Token
                                        │
                                        ▼
                              ┌──────────────────┐
                              │ Firebase Client  │
                              │ signInWithToken  │
                              └──────────────────┘
```

---

## Troubleshooting

### "Invalid redirect_uri" error
- Make sure the redirect URL in LinkedIn matches exactly:
  - Development: `http://localhost:3000/api/auth/linkedin/callback`
  - Production: `https://your-domain.com/api/auth/linkedin/callback`

### "Firebase Admin initialization failed" error
- Check that `FIREBASE_ADMIN_PRIVATE_KEY` is properly formatted with quotes
- Ensure the private key includes `\n` for newlines
- Verify `FIREBASE_ADMIN_CLIENT_EMAIL` matches the service account email

### "Access denied" error from LinkedIn
- Ensure "Sign In with LinkedIn using OpenID Connect" product is approved
- Check that Client ID and Secret are correct
- Verify the redirect URL is added to LinkedIn app

### User not created in Firebase
- Check Firebase Console → Authentication → Users
- Look at server logs for any errors in the callback route

---

## Security Notes

- **Never commit `.env.local`** to version control
- **Firebase Admin credentials** must be kept secret on the server
- The Firebase client config values are safe to expose (they're public)
- Custom tokens expire after 1 hour by default

---

## Production Deployment

When deploying to production:

1. Update `NEXT_PUBLIC_BASE_URL` to your production domain
2. Add the production callback URL to LinkedIn app
3. Set all environment variables in your hosting platform (Vercel, etc.)
4. Ensure HTTPS is enabled

---

## Summary Checklist

- [ ] Created Firebase project
- [ ] Enabled Authentication in Firebase
- [ ] Created LinkedIn app with OpenID Connect product
- [ ] Added localhost callback URL to LinkedIn app
- [ ] Generated Firebase Admin SDK private key
- [ ] Added all environment variables to `.env.local`
- [ ] Tested login flow locally
