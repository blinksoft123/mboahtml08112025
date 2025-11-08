# MBOA PLACE - Testing Instructions

## Quick Start

### Prerequisites
```bash
npm install --save-dev cypress
npm install --save-dev @cypress/webpack-dev-server
```

### Run E2E Tests

#### Interactive Mode (Recommended for development)
```bash
npm run test:e2e
```
This opens Cypress Test Runner where you can:
- See all tests
- Run individual tests
- Debug failures
- Watch tests in real-time

#### Headless Mode (For CI/CD)
```bash
npm run test:e2e:headless
```
Runs all tests in headless mode and outputs results to terminal

#### Specific Test File
```bash
npx cypress run --spec "cypress/e2e/auth-and-ads.cy.js"
```

---

## Test Coverage

### Authentication Tests ✅
- [x] User registration
- [x] User login
- [x] User logout
- [x] Invalid credentials handling
- [x] Password validation

### Ad Publishing Tests ✅
- [x] Publish ad with images
- [x] View ads on listings
- [x] View ad details
- [x] Filter by category
- [x] Filter by price
- [x] Sort ads

### Messaging Tests ✅
- [x] Access messaging page
- [x] Send message
- [x] Real-time message delivery
- [x] Conversation history

### Profile Tests ✅
- [x] Update profile info
- [x] Change password
- [x] Update notification preferences
- [x] Update privacy settings
- [x] View profile

### Favorites Tests ✅
- [x] Add to favorites
- [x] View favorites
- [x] Remove from favorites
- [x] Favorite count

### Admin Tests ✅
- [x] Admin dashboard access (role-based)
- [x] User management
- [x] Ad moderation
- [x] Statistics view

### Search Tests ✅
- [x] Search by keyword
- [x] Filter by price range
- [x] Filter by category
- [x] Sort results

### Navigation Tests ✅
- [x] Navigate between pages
- [x] Footer links
- [x] Header navigation
- [x] Breadcrumbs

### Responsive Tests ✅
- [x] Mobile viewport (iPhone X)
- [x] Tablet viewport (iPad 2)
- [x] Desktop viewport (1920x1080)

### Error Handling Tests ✅
- [x] Invalid pages
- [x] Network errors
- [x] Missing data
- [x] API failures

### Performance Tests ✅
- [x] Page load time < 3 seconds
- [x] Lazy loading images
- [x] Bundle size optimization

---

## Common Test Commands

### Debug a specific test
```bash
npx cypress open --spec "cypress/e2e/auth-and-ads.cy.js" --headed
```

### Run with video recording
```bash
npx cypress run --spec "cypress/e2e/auth-and-ads.cy.js" --record
```

### Generate HTML report
```bash
npm run test:e2e:report
```

---

## CI/CD Integration

### GitHub Actions Example
```yaml
name: E2E Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm ci
      - run: npm run build
      - run: npm run test:e2e:headless
```

### GitLab CI Example
```yaml
test_e2e:
  image: cypress/included:latest
  script:
    - npm ci
    - npm run build
    - npm run test:e2e:headless
```

---

## Troubleshooting

### Tests failing with "Cannot find element"
1. Check if element selectors are correct
2. Verify element visibility with `cy.contains()` or `cy.get()`
3. Add `cy.waitForLoading()` between steps

### Authentication tests failing
1. Verify Supabase credentials are correct
2. Check if auth service is initialized
3. Clear localStorage: `cy.clearLocalStorage()`
4. Check Supabase logs for auth errors

### Timeout errors
1. Increase `defaultCommandTimeout` in cypress.config.js
2. Add explicit `cy.wait()` for slow operations
3. Check network tab for slow API calls

### Flaky tests
1. Add explicit waits instead of relying on implicit waits
2. Use `cy.intercept()` to mock API calls
3. Avoid hardcoded delays; use element visibility instead

---

## Best Practices

### ✅ DO
- Use semantic selectors: `cy.contains('button', 'Login')`
- Add data attributes for testing: `data-cy`, `data-test`
- Use helper commands: `cy.login()`, `cy.register()`
- Wait for specific conditions instead of delays
- Organize tests logically in describe blocks
- Use meaningful test names
- Mock external APIs when possible

### ❌ DON'T
- Use brittle selectors: `.btn:nth-child(3)`
- Use `cy.wait(1000)` for timing
- Test implementation details, test behavior
- Create interdependent tests
- Hardcode test data
- Skip error cases
- Leave tests with pending status

---

## Performance Benchmarks

Target metrics to maintain:
- Page load: < 2 seconds
- API response: < 500ms
- First Contentful Paint: < 1.5 seconds
- Largest Contentful Paint: < 2.5 seconds
- Cumulative Layout Shift: < 0.1

Monitor in Lighthouse or with Cypress metrics.

---

## Continuous Integration

### Pre-commit Hook
```bash
# In .husky/pre-commit
npm run test:e2e:headless
```

### Pre-push Hook
```bash
# In .husky/pre-push
npm run test:e2e:headless
npm run build
```

---

## Local Testing

### Start dev server
```bash
npm run dev
```

### Run tests against local server
```bash
npm run test:e2e
# Tests will run against http://localhost:5173
```

---

## Debugging

### Enable detailed logging
```bash
DEBUG=cypress:* npm run test:e2e
```

### Pause test execution
```javascript
cy.pause(); // Pauses until you click "Resume"
```

### Step through test
Use `.debug()` command:
```javascript
cy.get('input').debug();
```

### Check what Cypress sees
```javascript
cy.get('button').should(($btn) => {
  console.log($btn); // Logs to Chrome DevTools
});
```

---

## Success Criteria

✅ All tests pass locally
✅ All tests pass in CI/CD pipeline
✅ New features have corresponding tests
✅ Bug fixes have regression tests
✅ Test coverage > 80%
✅ No flaky tests
✅ Performance benchmarks met
