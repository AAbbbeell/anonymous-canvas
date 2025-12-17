# Authentication Setup Guide

## Multiple Sign-In Options

Your Anonymous Canvas app now supports multiple authentication methods:

1. **Google OAuth** - Sign in with Google account
2. **Email/Password** - Quick sign in with email and password
3. **Traditional Registration** - Manual student registration with complete details

## Setting Up OAuth Providers in Supabase

To enable Google and GitHub authentication, you need to configure them in your Supabase project:

### 1. Google OAuth Setup

#### Step 1: Go to Google Cloud Console
1. Visit [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Go to **APIs & Services** → **Credentials**

#### Step 2: Create OAuth 2.0 Client ID
1. Click **Create Credentials** → **OAuth client ID**
2. Select **Web application**
3. Add authorized redirect URIs - You'll need your Supabase project URL:
   
   **To get your redirect URI:**
   - Go to your [Supabase Dashboard](https://supabase.com/dashboard)
   - Open your project
   - Go to **Settings** (gear icon) → **API**
   - Look for **Project URL** - it will be something like: `https://abcdefghijk.supabase.co`
   - Your redirect URI is: `YOUR_PROJECT_URL/auth/v1/callback`
   
   **Example:**
   ```
   https://abcdefghijk.supabase.co/auth/v1/callback
   ```
   
4. Copy your **Client ID** and **Client Secret**

#### Step 3: Configure in Supabase
1. Go to your [Supabase Dashboard](https://supabase.com/dashboard)
2. Navigate to **Authentication** → **Providers**
3. Find **Google** and enable it
4. Paste your **Client ID** and **Client Secret**
5. Click **Save**

---

## Find Your Redirect URI (Important!)

Your OAuth redirect URI is needed for Google OAuth setup. Here's how to get it:

### Method 1: From Supabase Dashboard (Easiest)
1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Open your project
3. Click **Settings** (gear icon in the left sidebar)
4. Go to **API** tab
5. Find **Project URL** (e.g., `https://abcdefghijk.supabase.co`)
6. Your redirect URI is: **Project URL + `/auth/v1/callback`**
   
   **Example:** If your Project URL is `https://abcdefghijk.supabase.co`
   
   Your redirect URI is: `https://abcdefghijk.supabase.co/auth/v1/callback`

### Method 2: From URL Bar
When you're in your Supabase Dashboard, look at the URL:
- Format: `https://supabase.com/dashboard/project/YOUR_PROJECT_REF`
- Your redirect URI is: `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`

**⚠️ Important Notes:**
- Copy the entire URL including `https://`
- Don't add a trailing slash at the end
- The URL must match exactly in Google Cloud Console

---

## Testing Authentication

After setup:

1. **Test Google Sign In**:
   - Go to `/signup` or `/signin` page
   - Click "Continue with Google"
   - Sign in with your Google account
   - You'll be redirected back to the homepage

2. **Test Email/Password Auth**:
   - Go to `/signin` page
   - Enter email and password
   - Click "Sign In" or "Sign Up"
   - Follow email verification if signing up

3. **Test Traditional Registration**:
   - Fill out the student registration form
   - Submit your details
   - Data will be saved to the database

---

## Features

### User Experience
- ✨ **Beautiful Google Login Button** with hover effects
- 🎨 **Consistent with your app's design** (purple/blue gradient theme)
- 🔄 **Loading states** during authentication
- 🎭 **Dark mode support** for all buttons
- 📱 **Fully responsive** on all devices

### User Profile
- 👤 **User avatar** displayed in header after login
- 📧 **Email and name** shown in dropdown
- 🚪 **Sign out option** in user menu
- 🔒 **Secure authentication** with Supabase Auth

### Benefits
- **No password management** for users with social login
- **Faster registration** - one click sign up
- **Trusted providers** - users feel safer
- **Better conversion** - reduced friction in sign up flow

---

## Security Notes

- OAuth tokens are securely managed by Supabase
- User sessions are automatically handled
- All authentication is encrypted with HTTPS
- Redirect URLs must match exactly (including trailing slashes)

---

## Troubleshooting

### "Invalid redirect URI"
- Check that your redirect URI in Google/GitHub matches exactly: `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`
- No trailing slash
- Use your actual project reference ID

### "OAuth app not found"
- Verify OAuth is enabled in Supabase Dashboard
- Double-check Client ID and Secret are correct
- Make sure you clicked "Save" in Supabase

### "User not redirected after login"
- Check your `redirectTo` URL in the code
- Ensure your app URL is added to **Redirect URLs** in Supabase → Authentication → URL Configuration

### Users can't sign out
- Check browser console for errors
- Verify Supabase client is properly initialized
- Clear browser cookies and try again

---

## Need More Providers?

Want to add more sign-in options? Supabase also supports:

- **GitHub**
- **Facebook**
- **Twitter**
- **Discord**
- **Azure**
- **Apple**
- And many more...

Just enable them in your Supabase Dashboard under **Authentication** → **Providers** and follow similar setup steps!

---

## Local Development

For local testing:

1. Add `http://localhost:5173` to your OAuth app's authorized redirect URIs
2. Use the Supabase callback URL with your project reference
3. Make sure your `.env` file has the correct Supabase credentials

---

## Next Steps

1. ✅ Set up Google OAuth (recommended - most users have Google accounts)
2. 🎨 Customize the sign-up page further if needed
3. 📊 Monitor user sign-ups in Supabase Dashboard → Authentication → Users
4. 🔐 Add role-based access control if needed (admin vs regular users)
5. 📧 Configure email templates in Supabase for password resets and confirmations

Happy authenticating! 🎉
