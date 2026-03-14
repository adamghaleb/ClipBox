# ClipBox — OAuth Provider Setup Guide

## What We Need

ClipBox uses Supabase for authentication. To enable Google and Discord login, we need OAuth credentials from each provider.

---

## 1. Google OAuth Setup

1. Go to **[Google Cloud Console](https://console.cloud.google.com/apis/credentials)**
2. Select or create a project
3. Click **"+ Create Credentials"** → **"OAuth client ID"**
4. Application type: **Web application**
5. Name: `ClipBox`
6. Under **Authorized redirect URIs**, add:
   ```
   https://dwkuvswyoabmnqbyfyvm.supabase.co/auth/v1/callback
   ```
7. Click **Create**
8. Copy the **Client ID** and **Client Secret**

> If prompted to configure the OAuth consent screen first, set it to "External", add the app name "ClipBox", and your email as the support contact. No scopes need to be added manually.

---

## 2. Discord OAuth Setup

1. Go to **[Discord Developer Portal](https://discord.com/developers/applications)**
2. Click **"New Application"** → Name it `ClipBox` → Create
3. Go to the **OAuth2** tab in the left sidebar
4. Copy the **Client ID** from the top
5. Under **Client Secret**, click **"Reset Secret"** and copy it
6. Under **Redirects**, click **"Add Redirect"** and enter:
   ```
   https://dwkuvswyoabmnqbyfyvm.supabase.co/auth/v1/callback
   ```
7. Click **Save Changes**

---

## What To Send Back

Please send the following 4 values:

| Provider              | Value                                  |
| --------------------- | -------------------------------------- |
| Google Client ID      | `xxxxxxxxx.apps.googleusercontent.com` |
| Google Client Secret  | `GOCSPX-xxxxxxxxx`                     |
| Discord Client ID     | `000000000000000000`                   |
| Discord Client Secret | `xxxxxxxxxxxxxxxxx`                    |

> Send these securely (not in a public channel). They are private credentials.

---

## That's It!

Once we have these 4 values, we'll plug them into Supabase and Google + Discord login will be live.
