# 🧪 TESTING PLAN - Feature by Feature

## ✅ CLEANUP COMPLETE
- ✓ Files cleaned  
- ✓ auth.js simplified (email only)
- ✓ Build successful

## 🚀 TESTING STEPS

### Phase 4: AUTHENTICATION TEST
**Goal**: Register and login work

**Steps**:
1. Go to `/register.html`
2. Fill form:
   - Name: "Test User"
   - Email: "test@example.com"
   - Phone: "+237600000000"
   - Password: "TestPass123"
   - Confirm: "TestPass123"
3. Click "Créer mon compte"
4. ✅ Should see: "Inscription réussie !" notification
5. ✅ Should redirect to login after 2 seconds

**If fails**:
- Check browser console for errors (F12 → Console)
- Check Supabase dashboard for error messages
- Verify `.env` variables are correct

---

### Phase 5: HOME PAGE TEST
**Goal**: Home page loads featured ads

**Steps**:
1. Go to `/home.html`
2. ✅ Should see ads displayed
3. ✅ Should show categories
4. ✅ Page should not be empty

**If fails**:
- Check console for errors
- Check if ads table has data in Supabase
- Check if services are initializing

---

### Phase 6: LISTINGS PAGE TEST
**Goal**: Search, filter, pagination work

**Steps**:
1. Go to `/listings.html`
2. ✅ Should see list of ads
3. Try search: type keyword, press Enter
4. ✅ Results should filter
5. Try pagination: click next/prev
6. ✅ Should load different ads

**If fails**:
- Check console for errors
- Verify search service is working
- Check pagination logic

---

### Phase 7: USER PROFILE TEST
**Goal**: Profile page shows user data

**Steps**:
1. After login, go to `/profile.html`
2. ✅ Should show your name and info
3. ✅ Should show your ads count
4. ✅ Should show your reviews

**If fails**:
- Check if logged in
- Check profiles table in Supabase
- Verify RLS policies allow read

---

### Phase 8: CREATE AD TEST
**Goal**: Can publish new ad

**Steps**:
1. After login, go to `/publish-ad.html`
2. Fill form:
   - Title: "Test Product"
   - Description: "Test description"
   - Price: "50000"
   - Category: Select one
   - Images: Upload optional
3. Click "Publier"
4. ✅ Should see success message
5. ✅ Ad should appear in listings

**If fails**:
- Check console for errors
- Verify Supabase connection
- Check ads table permissions

---

### Phase 9: MESSAGING TEST
**Goal**: Messaging system works

**Steps**:
1. Go to `/messaging.html`
2. ✅ Should load conversations
3. Click on a conversation
4. ✅ Should show messages
5. Type a message and send
6. ✅ Message should appear

**If fails**:
- Check console for errors
- Verify messaging service
- Check real-time subscriptions

---

### Phase 10: PERFORMANCE CHECK
**Goal**: Site is fast and optimized

**Steps**:
1. Open Firefox DevTools (F12)
2. Go to "Performance" tab
3. Click record
4. Reload page `/home.html`
5. Stop recording after 5 seconds
6. ✅ Check metrics:
   - Load time < 3 seconds
   - LCP (Largest Content Paint) < 2.5s
   - CLS (Cumulative Layout Shift) < 0.1

**Or use Google Lighthouse**:
1. DevTools → Lighthouse
2. Click "Analyze page load"
3. ✅ Target: Score > 80

---

## 📋 QUICK TEST CHECKLIST

```
AUTHENTICATION:
☐ Register with valid email/phone
☐ Validation works (try invalid email)
☐ Password confirmation works
☐ Login with correct credentials
☐ Logout works

HOME PAGE:
☐ Ads load
☐ No console errors
☐ Page layout correct

LISTINGS:
☐ Ads display
☐ Search filters results
☐ Pagination works
☐ Category filter works

USER PROFILE:
☐ Profile page loads
☐ Shows correct user data
☐ Shows ads count

CREATE AD:
☐ Form validates
☐ File upload works
☐ Ad publishes successfully
☐ Appears in listings

MESSAGING:
☐ Conversations load
☐ Can read messages
☐ Can send messages

PERFORMANCE:
☐ Page loads < 3 seconds
☐ No jank or stuttering
☐ Lighthouse score > 80
```

---

## 🔴 IF SOMETHING BREAKS

1. **Check the console** (F12 → Console tab)
2. **Look for error messages** - they tell you what's wrong
3. **Check Supabase dashboard** for database issues
4. **Verify env variables** in `.env` file
5. **Clear browser cache** (sometimes helps)
6. **Rebuild**: `npm run build`

---

## ✨ SUCCESS CRITERIA

All tests should pass for production readiness:
- ✅ Auth works
- ✅ All pages load without errors
- ✅ Features function as expected
- ✅ Performance is good
- ✅ No console errors

**Current Status**: Ready to test 🚀
