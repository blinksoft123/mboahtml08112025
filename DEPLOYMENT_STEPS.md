# 🚀 DEPLOYMENT & BACKEND SETUP - Step by Step

## Phase 1: Prepare Code (✅ DONE)
- ✅ Code cleaned
- ✅ auth.js simplified
- ✅ Build successful
- ✅ dist/ folder ready

---

## Phase 2: Deploy to Vercel (DO THIS NOW)

### Step 1: Push to GitHub
```bash
cd C:\Users\blinksofttech\Desktop\mboahtml

# Initialize git if not done
git init
git add -A
git commit -m "Production: Cleaned codebase, ready for deployment"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/mboahtml.git
git push -u origin main
```

### Step 2: Deploy on Vercel
1. Go to: https://vercel.com/new
2. Click "Import Git Repository"
3. Paste your GitHub repo URL
4. Vercel should auto-detect settings:
   - Framework: Vite ✓
   - Build command: `npm run build` ✓
   - Output directory: `dist` ✓
5. Click "Environment Variables" and add:
   ```
   VITE_SUPABASE_URL = https://hmkcidlhlmdwalgjtwcd.supabase.co
   VITE_SUPABASE_ANON_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```
6. Click "Deploy"
7. ✅ Wait 2-3 minutes for deployment to complete

### Step 3: Get Your Production URL
- Vercel will show your URL (e.g., `your-project.vercel.app`)
- Copy this URL

---

## Phase 3: Setup Supabase Backend (DO THIS NEXT)

### Step 1: Create Database Tables
Go to: https://supabase.com/dashboard/project/hmkcidlhlmdwalgjtwcd/sql

**Create new query, run one at a time:**

#### Query 1: PROFILES TABLE
```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  phone TEXT,
  email TEXT,
  avatar_url TEXT,
  bio TEXT,
  address TEXT,
  rating DECIMAL(3,2) DEFAULT 0,
  role TEXT DEFAULT 'user',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Policy: Public can read
CREATE POLICY "Public profiles are viewable by everyone"
  ON profiles FOR SELECT
  USING (true);

-- Policy: Users can update own profile
CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- Policy: Users can insert their own profile
CREATE POLICY "Users can insert their own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);
```

#### Query 2: CATEGORIES TABLE
```sql
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  icon TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Categories are viewable by everyone"
  ON categories FOR SELECT
  USING (true);

INSERT INTO categories (name, slug) VALUES
  ('Electronics', 'electronics'),
  ('Clothing', 'clothing'),
  ('Furniture', 'furniture'),
  ('Real Estate', 'real-estate'),
  ('Vehicles', 'vehicles'),
  ('Services', 'services'),
  ('Other', 'other');
```

#### Query 3: ADS TABLE
```sql
CREATE TABLE ads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  price DECIMAL(12,2),
  currency TEXT DEFAULT 'XAF',
  category_id UUID REFERENCES categories(id),
  condition TEXT,
  location TEXT,
  latitude FLOAT,
  longitude FLOAT,
  images TEXT[],
  contact_phone TEXT,
  contact_whatsapp TEXT,
  is_featured BOOLEAN DEFAULT false,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  views_count INTEGER DEFAULT 0
);

CREATE INDEX idx_ads_user_id ON ads(user_id);
CREATE INDEX idx_ads_status ON ads(status);
CREATE INDEX idx_ads_category_id ON ads(category_id);

ALTER TABLE ads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read active ads"
  ON ads FOR SELECT
  USING (status = 'active');

CREATE POLICY "Users can insert own ads"
  ON ads FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own ads"
  ON ads FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own ads"
  ON ads FOR DELETE
  USING (auth.uid() = user_id);
```

#### Query 4: MESSAGES TABLE
```sql
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  from_user_id UUID NOT NULL REFERENCES profiles(id),
  to_user_id UUID NOT NULL REFERENCES profiles(id),
  ad_id UUID REFERENCES ads(id),
  content TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_messages_to_user ON messages(to_user_id);
CREATE INDEX idx_messages_from_user ON messages(from_user_id);

ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read their messages"
  ON messages FOR SELECT
  USING (auth.uid() = to_user_id OR auth.uid() = from_user_id);

CREATE POLICY "Users can send messages"
  ON messages FOR INSERT
  WITH CHECK (auth.uid() = from_user_id);
```

#### Query 5: REVIEWS TABLE
```sql
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reviewer_id UUID NOT NULL REFERENCES profiles(id),
  reviewed_id UUID NOT NULL REFERENCES profiles(id),
  ad_id UUID REFERENCES ads(id),
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_reviews_reviewed_user ON reviews(reviewed_id);

ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read reviews"
  ON reviews FOR SELECT
  USING (true);

CREATE POLICY "Users can create reviews"
  ON reviews FOR INSERT
  WITH CHECK (auth.uid() = reviewer_id);
```

#### Query 6: FAVORITES TABLE
```sql
CREATE TABLE favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  ad_id UUID NOT NULL REFERENCES ads(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, ad_id)
);

CREATE INDEX idx_favorites_user ON favorites(user_id);

ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own favorites"
  ON favorites FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
```

#### Query 7: PAYMENTS TABLE
```sql
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id),
  stripe_payment_id TEXT UNIQUE,
  amount DECIMAL(12,2),
  currency TEXT DEFAULT 'XAF',
  status TEXT DEFAULT 'pending',
  ad_id UUID REFERENCES ads(id),
  created_at TIMESTAMP DEFAULT NOW()
);

ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own payments"
  ON payments FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create payments"
  ON payments FOR INSERT
  WITH CHECK (auth.uid() = user_id);
```

### Step 2: Create Storage Buckets
1. Go to: Storage → Buckets
2. Create bucket "avatars"
   - Make PUBLIC
   - Allow authenticated users to upload
3. Create bucket "ad-images"
   - Make PUBLIC
   - Allow authenticated users to upload

### Step 3: Configure Auth Redirect URLs
1. Go to: Authentication → Settings
2. Under "Authorized redirect URLs" add:
   ```
   http://localhost:5500
   https://your-vercel-url.vercel.app
   ```

---

## Phase 4: Test Everything

### Test 1: Register User (On Production)
1. Go to: `https://your-site.vercel.app/register.html`
2. Fill form with:
   - Name: "Test User"
   - Email: "test@example.com"
   - Phone: "+237600000000"
   - Password: "TestPass123!"
   - Confirm: "TestPass123!"
3. Click "Créer mon compte"
4. ✅ Should see success notification
5. Check in Supabase Dashboard → Authentication → Users
   - New user should appear

### Test 2: Login (On Production)
1. Go to: `https://your-site.vercel.app/login.html`
2. Enter:
   - Email: "test@example.com"
   - Password: "TestPass123!"
3. Click "Se connecter"
4. ✅ Should see success notification and redirect to dashboard

### Test 3: Load Home Page
1. Go to: `https://your-site.vercel.app/home.html`
2. ✅ Should load (even if no ads, page should work)

### Test 4: Check Supabase Connection
1. On production site, press F12 (console)
2. Type:
   ```javascript
   window.auth.getCurrentUser().then(res => console.log(res))
   ```
3. ✅ Should show user or { success: false, user: null }

---

## Phase 5: Add Sample Data (Optional)

### Add Test Ads
Go to Supabase Dashboard → Database → ads table
- Click "Insert" → "New row"
- Add test ads manually

OR run SQL:
```sql
INSERT INTO ads (user_id, title, description, price, currency, status) VALUES
  ('your-user-id-here', 'Test Ad', 'Test Description', 50000, 'XAF', 'active');
```

---

## 🎯 Success Checklist

- ✅ Code deployed to Vercel
- ✅ All 7 tables created in Supabase
- ✅ RLS enabled on all tables
- ✅ Storage buckets created (avatars, ad-images)
- ✅ Auth redirect URLs configured
- ✅ User registration works
- ✅ User login works
- ✅ Profile created automatically
- ✅ Can see users in Supabase dashboard

---

## 🆘 If Something Breaks

### Issue: Deploy fails
- Check build log in Vercel dashboard
- Ensure `npm run build` works locally
- Check env variables are set

### Issue: Registration fails
- Check Supabase is accessible (no 500 errors)
- Check profiles table exists
- Check auth is enabled

### Issue: Profile not created
- Check if trigger is needed
- Manually insert profile row in Supabase

### Issue: Can't see users in dashboard
- Go to: Authentication → Users
- Check for errors
- Make sure RLS is correct

---

## 📊 Architecture Overview

```
Browser (Frontend)
    ↓
Vercel (Static Hosting)
    ↓
Supabase API (Backend)
    ├─ Authentication (email/password)
    ├─ Database (PostgreSQL)
    │  ├─ profiles
    │  ├─ ads
    │  ├─ categories
    │  ├─ messages
    │  ├─ reviews
    │  ├─ favorites
    │  └─ payments
    ├─ Storage (Images)
    │  ├─ avatars
    │  └─ ad-images
    └─ Real-time (Subscriptions)
```

---

## 📋 Current Status

✅ **Frontend**: Deployed to Vercel
⏳ **Backend**: Ready to configure (follow steps above)
🔄 **Next**: Run all Supabase setup queries

---

**Estimated Time**:
- Vercel deployment: 5-10 minutes
- Supabase setup: 10-15 minutes
- Testing: 5 minutes
- **Total: ~30 minutes**

Good luck! 🚀
