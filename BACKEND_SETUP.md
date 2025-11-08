# 🔧 BACKEND SETUP - Complete Configuration Guide

## 🎯 Overview
MBOA PLACE uses **Supabase** as the complete backend (authentication, database, storage, real-time).

**Key Services**:
- ✅ Authentication (email/password)
- ✅ Database (PostgreSQL)
- ✅ Real-time subscriptions
- ✅ File storage (for images)
- ✅ Row-Level Security (RLS)

---

## 📋 Current Backend Configuration

### Supabase Project
```
Project ID: hmkcidlhlmdwalgjtwcd
URL: https://hmkcidlhlmdwalgjtwcd.supabase.co
Region: Closest to your region
```

### Environment Variables (Already Set in .env)
```
VITE_SUPABASE_URL=https://hmkcidlhlmdwalgjtwcd.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 🗂️ Database Schema (What You Need to Create)

### 1️⃣ PROFILES TABLE
Stores user information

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
```

**RLS Policy**:
```sql
-- Public can read all profiles
CREATE POLICY "Public profiles are viewable by everyone"
  ON profiles FOR SELECT
  USING (true);

-- Users can update their own profile
CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- Trigger auto-insert profile on user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
```

---

### 2️⃣ ADS TABLE
Stores advertisements/listings

```sql
CREATE TABLE ads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  price DECIMAL(12,2),
  currency TEXT DEFAULT 'XAF',
  category_id UUID REFERENCES categories(id),
  condition TEXT, -- 'new', 'like_new', 'good', 'fair'
  location TEXT,
  latitude FLOAT,
  longitude FLOAT,
  images TEXT[], -- Array of image URLs
  contact_phone TEXT,
  contact_whatsapp TEXT,
  is_featured BOOLEAN DEFAULT false,
  status TEXT DEFAULT 'active', -- 'active', 'sold', 'inactive'
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  views_count INTEGER DEFAULT 0
);

CREATE INDEX idx_ads_user_id ON ads(user_id);
CREATE INDEX idx_ads_status ON ads(status);
CREATE INDEX idx_ads_category_id ON ads(category_id);
```

**RLS Policy**:
```sql
-- Everyone can read active ads
CREATE POLICY "Anyone can read active ads"
  ON ads FOR SELECT
  USING (status = 'active');

-- Users can insert their own ads
CREATE POLICY "Users can create ads"
  ON ads FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update/delete their own ads
CREATE POLICY "Users can manage own ads"
  ON ads FOR UPDATE
  USING (auth.uid() = user_id);
```

---

### 3️⃣ CATEGORIES TABLE
Product categories

```sql
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  icon TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

INSERT INTO categories (name, slug) VALUES
  ('Electronics', 'electronics'),
  ('Clothing', 'clothing'),
  ('Furniture', 'furniture'),
  ('Real Estate', 'real-estate'),
  ('Vehicles', 'vehicles'),
  ('Services', 'services'),
  ('Other', 'other');
```

---

### 4️⃣ MESSAGES TABLE
Real-time messaging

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
```

**RLS Policy**:
```sql
-- Users can only read messages for themselves
CREATE POLICY "Users can read their messages"
  ON messages FOR SELECT
  USING (auth.uid() = to_user_id OR auth.uid() = from_user_id);

-- Users can only send messages
CREATE POLICY "Users can send messages"
  ON messages FOR INSERT
  WITH CHECK (auth.uid() = from_user_id);
```

---

### 5️⃣ REVIEWS TABLE
User reviews/ratings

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
```

---

### 6️⃣ FAVORITES TABLE
Saved/bookmarked ads

```sql
CREATE TABLE favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  ad_id UUID NOT NULL REFERENCES ads(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, ad_id)
);

CREATE INDEX idx_favorites_user ON favorites(user_id);
```

---

### 7️⃣ PAYMENTS TABLE
Stripe payment tracking

```sql
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id),
  stripe_payment_id TEXT UNIQUE,
  amount DECIMAL(12,2),
  currency TEXT DEFAULT 'XAF',
  status TEXT DEFAULT 'pending', -- 'pending', 'completed', 'failed'
  ad_id UUID REFERENCES ads(id),
  created_at TIMESTAMP DEFAULT NOW()
);
```

---

## 🔐 Storage Buckets

You need to create 2 public buckets in Supabase Storage:

### Bucket 1: `avatars`
For user profile pictures
- **Visibility**: Public
- **Policy**: Allow authenticated users to upload, anyone to read

### Bucket 2: `ad-images`
For ad product images
- **Visibility**: Public
- **Policy**: Allow authenticated users to upload, anyone to read

---

## ✅ SETUP CHECKLIST

### Step 1: Create Tables in Supabase
1. Go to: https://supabase.com/dashboard/project/hmkcidlhlmdwalgjtwcd/sql
2. Create a new query
3. Copy-paste each SQL table creation script above
4. Run each query
5. ✅ All 7 tables should exist

### Step 2: Enable Row-Level Security
1. Go to: Database → Policies
2. For each table, click "Enable RLS"
3. Add policies from above (or use Supabase's templates)
4. ✅ RLS should be "ENABLED" on all tables

### Step 3: Create Storage Buckets
1. Go to: Storage → Buckets
2. Create bucket "avatars"
   - Make it PUBLIC
3. Create bucket "ad-images"
   - Make it PUBLIC
4. ✅ Both buckets should exist

### Step 4: Set Up Auth
1. Go to: Authentication → Providers
2. Email/Password should be ENABLED (it is by default)
3. Go to: Authentication → Email Templates
4. Keep defaults or customize
5. ✅ Email auth is ready

### Step 5: Test Connection
In browser console (F12 → Console):
```javascript
window.auth.initSupabase()
// Should return: Supabase client object (no errors)
```

If error: Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env

---

## 🎯 Services Layer (Frontend)

All database operations go through these services:

### authService - `src/lib/auth.js`
```javascript
registerWithEmail(email, password, fullName, phone, confirmPassword)
loginWithEmail(email, password)
logout()
getCurrentUser()
getUserProfile(userId)
```

### adsService - `src/lib/ads.js`
```javascript
getAds({ page, limit, categoryId, search, location })
getAdById(adId)
getUserAds(userId)
createAd(adData)
updateAd(adId, updates)
deleteAd(adId)
```

### profilesService - `src/lib/profiles.js`
```javascript
getCurrentProfile()
getProfileById(userId)
updateProfile(updates)
uploadAvatar(file)
getUserStats(userId)
```

### messagingService - `src/lib/messaging.js`
```javascript
getConversations(userId)
getMessages(fromUserId, toUserId)
sendMessage(fromUserId, toUserId, content, adId)
markAsRead(messageId)
```

### Other Services
- `reviewsService` - `src/lib/reviews.js`
- `favoritesService` - `src/lib/favorites.js`
- `categoriesService` - `src/lib/categories.js`
- `searchService` - `src/lib/search.js`
- `storageService` - `src/lib/storage.js`
- `paymentsService` - `src/lib/payments.js`

---

## 🚀 Deployment to Vercel

### Prerequisites
1. GitHub account (with code pushed)
2. Vercel account (vercel.com)

### Deploy Steps
1. Go to: https://vercel.com/new
2. Import your GitHub repository
3. Configure:
   - Framework: Vite
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. Add Environment Variables:
   ```
   VITE_SUPABASE_URL=https://hmkcidlhlmdwalgjtwcd.supabase.co
   VITE_SUPABASE_ANON_KEY=your_key_here
   ```
5. Click "Deploy"
6. ✅ Site should be live in 2-3 minutes

### Post-Deploy
1. Get your Vercel URL (something like: `your-site.vercel.app`)
2. In Supabase Dashboard:
   - Go to: Authentication → Settings
   - Add your Vercel URL to "Authorized redirect URLs"
3. Test everything works on production

---

## 🔒 Security Checklist

- ✅ RLS enabled on all tables
- ✅ Policies restrict access properly
- ✅ No sensitive data in client code
- ✅ .env file NOT committed to git
- ✅ VITE_SUPABASE_ANON_KEY is anon key (safe for client)
- ✅ Stripe keys stored server-side (if using payments)

---

## 🧪 Testing Backend

### Test 1: Register User
```javascript
// In console:
window.auth.registerWithEmail(
  'test@example.com',
  'TestPass123!',
  'Test User',
  '+237600000000',
  'TestPass123!'
)
```

Expected: Success message, user created in Supabase

### Test 2: Login
```javascript
window.auth.loginWithEmail('test@example.com', 'TestPass123!')
```

Expected: Success message, session created

### Test 3: Get User Profile
```javascript
window.auth.getCurrentUser().then(res => console.log(res))
```

Expected: Returns { success: true, user: {...} }

### Test 4: Load Ads
```javascript
// In a page with adsService imported
adsService.init()
adsService.getAds({ page: 1, limit: 10 }).then(res => console.log(res))
```

Expected: Returns { success: true, ads: [...] }

---

## 🐛 Troubleshooting

| Problem | Solution |
|---------|----------|
| "Table doesn't exist" | Run SQL to create table |
| "RLS policy denied" | Check policies are correct |
| "Supabase not loaded" | Check CDN script loaded |
| "Auth failed" | Check credentials in .env |
| "Images don't upload" | Check storage bucket exists |
| "Real-time doesn't work" | Enable real-time in table settings |

---

## 📞 Support

- **Supabase Docs**: https://supabase.com/docs
- **Supabase Dashboard**: https://supabase.com/dashboard
- **Vercel Docs**: https://vercel.com/docs

---

**Current Status**: ✅ Ready for Backend Setup
**Next Step**: Follow checklist above to set up Supabase
