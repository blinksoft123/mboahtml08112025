# OAuth Setup Guide - MBOA PLACE

## Production Deployment URLs
- **Main**: https://mboahtml-f5yl9uobr-ernestwandie-gmailcoms-projects.vercel.app
- **Callback Path**: `/auth.html` (handled by Supabase Auth)

---

## 1. Google OAuth Setup

### Step 1: Go to Google Cloud Console
1. Visit https://console.cloud.google.com
2. Select or create project "MBOA PLACE"
3. Enable APIs:
   - Google+ API
   - Sign-in API

### Step 2: Create OAuth 2.0 Credentials
1. Go to **Credentials** → **Create Credentials** → **OAuth 2.0 Client IDs**
2. Select **Web application**
3. Add Authorized redirect URIs:
   ```
   https://hmkcidlhlmdwalgjtwcd.supabase.co/auth/v1/callback
   https://mboahtml-f5yl9uobr-ernestwandie-gmailcoms-projects.vercel.app/auth.html
   http://localhost:3000/auth.html
   ```
4. Copy **Client ID** and **Client Secret**

### Step 3: Update Supabase
1. Go to **Supabase Dashboard** → **Authentication** → **Providers**
2. Click **Google**
3. Paste:
   - **Client ID**: From Google Cloud
   - **Client Secret**: From Google Cloud
4. Save

---

## 2. Facebook OAuth Setup

### Step 1: Create Facebook App
1. Visit https://developers.facebook.com
2. Click **Create App** → **Consumer** → **Next**
3. Fill in details:
   - App Name: `MBOA PLACE`
   - App Contact Email: Use your email
   - Purpose: Commerce/Marketplace

### Step 2: Configure Facebook Login
1. Go to **Settings** → **Basic** (copy App ID & App Secret)
2. In **Products**, add **Facebook Login**
3. Go to **Settings** → **Basic** under Facebook Login
4. Add **Valid OAuth Redirect URIs**:
   ```
   https://hmkcidlhlmdwalgjtwcd.supabase.co/auth/v1/callback
   https://mboahtml-f5yl9uobr-ernestwandie-gmailcoms-projects.vercel.app/auth.html
   http://localhost:3000/auth.html
   ```

### Step 3: Update Supabase
1. Supabase Dashboard → **Authentication** → **Providers**
2. Click **Facebook**
3. Enable and paste:
   - **Client ID**: Facebook App ID
   - **Client Secret**: Facebook App Secret
4. Save

---

## 3. Email/Password Auth (Already Working)
- ✅ Configured in Supabase Auth
- ✅ Email templates set in Supabase
- ✅ No additional setup needed

---

## 4. Test OAuth Flows

### Google Login Test
```
1. Go to https://mboahtml-f5yl9uobr-ernestwandie-gmailcoms-projects.vercel.app
2. Click "Connexion avec Google"
3. Select your Google account
4. Should redirect to dashboard
5. Check Supabase Auth → Users to see new user
```

### Facebook Login Test
```
1. Go to https://mboahtml-f5yl9uobr-ernestwandie-gmailcoms-projects.vercel.app
2. Click "Connexion avec Facebook"
3. Enter credentials
4. Should redirect to dashboard
5. Check Supabase for new user
```

---

## 5. Troubleshooting

### Issue: Redirect URI mismatch
**Solution**: 
- Check exact URL in error message
- Verify it's added to OAuth provider
- Ensure HTTPS (not HTTP for production)

### Issue: Invalid credentials
**Solution**:
- Verify Client ID/Secret are correct
- Check they're not expired
- Regenerate if needed

### Issue: Can't find provider settings
**Solution**:
- Ensure provider is enabled in Supabase
- Check authentication method is active
- Verify redirect URL is exact match

---

## 6. Environment Variables

Update `.env.local` for development:
```
VITE_SUPABASE_URL=https://hmkcidlhlmdwalgjtwcd.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...
VITE_STRIPE_PUBLIC_KEY=pk_live_...
VITE_GOOGLE_MAPS_API_KEY=AIzaSy...
```

For Vercel (production), set in **Settings** → **Environment Variables**

---

## 7. Security Checklist

- ✅ HTTPS enabled (Vercel)
- ✅ Redirect URIs validated
- ✅ Secrets in environment variables
- ✅ RLS policies active on database
- ✅ Email verification enabled
- ⏳ Rate limiting (future)
- ⏳ CORS configured (if needed)

---

## Support

For issues, check:
1. Supabase Logs: https://app.supabase.com/project/hmkcidlhlmdwalgjtwcd/logs
2. Browser Console (F12)
3. Network tab for 401/403 errors
