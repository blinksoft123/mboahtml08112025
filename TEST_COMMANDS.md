# ⚡ Quick Test Commands

## 🚀 Local Development & Testing

### Build & Serve Locally
```bash
# Build the project
npm run build

# Serve locally (if you have a local server)
npm run dev

# Then open browser to:
http://localhost:5500/register.html
http://localhost:5500/login.html
http://localhost:5500/home.html
```

### Deploy to Production
```bash
# Push to GitHub (if you have it set up)
git add -A
git commit -m "Production: Cleanup and testing"
git push

# Vercel will auto-deploy when you push to main
```

## 🧪 Testing URLs (Production)

### Authentication
```
https://mboahtml-jf0ikuull-ernestwandie-gmailcoms-projects.vercel.app/register.html
https://mboahtml-jf0ikuull-ernestwandie-gmailcoms-projects.vercel.app/login.html
```

### Core Features
```
https://mboahtml-jf0ikuull-ernestwandie-gmailcoms-projects.vercel.app/home.html
https://mboahtml-jf0ikuull-ernestwandie-gmailcoms-projects.vercel.app/listings.html
https://mboahtml-jf0ikuull-ernestwandie-gmailcoms-projects.vercel.app/profile.html
https://mboahtml-jf0ikuull-ernestwandie-gmailcoms-projects.vercel.app/publish-ad.html
https://mboahtml-jf0ikuull-ernestwandie-gmailcoms-projects.vercel.app/messaging.html
```

## 🔧 Debugging Tips

### Open Browser Console
```
Chrome/Firefox: Press F12
Safari: Cmd+Option+I
```

### Check Errors
1. F12 → Console tab
2. Look for red error messages
3. Click on the error to see details

### Test Authentication
```javascript
// In console, type:
window.auth.getCurrentUser().then(result => console.log(result))

// Should show current user or { success: false, user: null }
```

### Test Supabase Connection
```javascript
// In console:
window.auth.initSupabase()

// Should return Supabase client if successful
```

### Check Form Validation
```javascript
// Test email validation:
window.auth.registerWithEmail('invalid', 'pass', 'name', 'phone', 'pass')

// Should show error: "Adresse email invalide"
```

## 📝 Test Scenarios

### Scenario 1: New User Registration
```
1. Go to /register.html
2. Fill all fields:
   - Name: Any name
   - Email: youremail@example.com
   - Phone: +237XXXXXXXXXX (10+ digits)
   - Password: Any password 8+ chars
   - Confirm: Same password
3. Click "Créer mon compte"
4. Expect: Success notification → Redirect to login
5. Check Supabase: New user in auth_users table
```

### Scenario 2: Login & Verify
```
1. Go to /login.html
2. Enter:
   - Email: (email from scenario 1)
   - Password: (password from scenario 1)
3. Click "Se connecter"
4. Expect: Success notification → Redirect to dashboard
5. Check Supabase: Session created
```

### Scenario 3: Load Home Page
```
1. After login (scenario 2)
2. Go to /home.html
3. Expect: Ads should load and display
4. If empty: Check ads table in Supabase has data
```

### Scenario 4: Test Listings
```
1. Go to /listings.html
2. Expect: List of ads appears
3. Try search: Type something, press Enter
4. Expect: Results filter
5. Try pagination: Click next/previous
6. Expect: Different ads load
```

## 🔍 Debugging Checklist

If something doesn't work:

- [ ] Is the page loading? (Check for 404)
- [ ] Are there console errors? (F12 → Console)
- [ ] Is Supabase connected? (Test in console)
- [ ] Are env variables set? (Check .env file)
- [ ] Is data in database? (Check Supabase dashboard)
- [ ] Did you rebuild? (npm run build)
- [ ] Clear browser cache? (Ctrl+Shift+Delete)

## 📊 Performance Check

### Lighthouse Test (Firefox)
```
1. Press F12
2. Open "Performance" tab
3. Click "Reload" button
4. Wait for recording to finish
5. Check metrics:
   - FCP (First Contentful Paint) < 2s
   - LCP (Largest Content Paint) < 2.5s
   - CLS (Cumulative Layout Shift) < 0.1
```

### Quick Load Time Test
```
1. F12 → Network tab
2. Reload page (Ctrl+R)
3. Check "Document" row:
   - Green means < 1 second
   - Yellow means 1-3 seconds
   - Red means > 3 seconds
```

## 💾 Database Management

### Access Supabase Dashboard
```
https://supabase.com/dashboard/project/hmkcidlhlmdwalgjtwcd/browser
```

### View Tables
1. Go to Dashboard → Database → Tables
2. Check:
   - `profiles` - User data
   - `ads` - Advertisements
   - `messages` - Messages
   - `reviews` - User reviews

### Check Row-Level Security
1. Go to Database → Policies
2. Each table should have RLS policies
3. Ensure policies allow:
   - Public read for ads, profiles
   - User-specific read/write for personal data

## 🆘 Common Issues & Fixes

### Issue: "Supabase not loaded"
**Fix**: Refresh page - CDN might be slow loading

### Issue: "User not authenticated"
**Fix**: Register and login first

### Issue: "No ads shown"
**Fix**: 
1. Check ads table has data
2. Check RLS policies allow read
3. Check for console errors

### Issue: Slow page load
**Fix**:
1. Clear browser cache
2. Check network tab for slow requests
3. Check Supabase query performance

### Issue: Form validation not working
**Fix**:
1. Check console for errors
2. Verify field IDs match in HTML and JS
3. Check form is actually on the page

## ✅ Success Indicators

- ✅ No red errors in console
- ✅ Forms submit successfully
- ✅ Notifications appear
- ✅ Pages redirect correctly
- ✅ Data loads and displays
- ✅ Buttons respond to clicks
- ✅ Page loads in < 3 seconds

---

**Ready to Test?** Start with Phase 4: Authentication
