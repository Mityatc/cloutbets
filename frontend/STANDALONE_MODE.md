# CloutBets - Standalone Mode Guide

## Overview
This guide explains how to run the CloutBets frontend in standalone mode for testing without backend connection or wallet authentication.

## How to Enable Standalone Mode

### Method 1: URL Parameter
Add `?standalone=true` to your URL:
```
http://localhost:5173?standalone=true
```

### Method 2: Local Storage
Open browser console and run:
```javascript
localStorage.setItem('cloutbets_standalone', 'true');
```
Then refresh the page.

## What's Mocked in Standalone Mode

### 1. Wallet Connection
- **Mock Wallet**: Always connected with admin privileges
- **Wallet Address**: `MockAdminWallet1234567890abcdef`
- **No Real Blockchain**: No actual Solana transactions

### 2. Admin Authentication
- **Always Admin**: All admin routes accessible without verification
- **No Backend Calls**: Admin verification bypassed
- **Mock Data**: All admin data is generated locally

### 3. API Calls
- **Mock Responses**: All API calls return mock data
- **No Network Requests**: No actual HTTP requests to backend
- **Realistic Data**: Mock data mimics real platform data

## Available Admin Routes

In standalone mode, you can access all admin routes:

- **Dashboard**: `/admin/dashboard`
- **Users**: `/admin/users`
- **Pools**: `/admin/pools`
- **Analytics**: `/admin/analytics`

## Mock Data Features

### Users Management
- 25 mock users with realistic stats
- Role management (user/admin)
- Pagination support
- User details with betting history

### Pools Management
- 30 mock prediction pools
- Status management (active/ended/closed/cancelled/failed)
- Platform filtering (Twitter, YouTube, Reddit, Spotify, Apple Music)
- Pool details with bets and comments

### Analytics Dashboard
- Platform statistics
- Recent activity feeds
- Volume and engagement metrics
- Status breakdowns

## Testing Features

### User Role Changes
- Click "Change Role" on any user
- Modal appears with role selection
- Mock API simulates successful update

### Pool Status Updates
- Click "Change Status" on any pool
- Modal appears with status selection
- Mock API simulates successful update

### Pagination
- Navigate through multiple pages
- Mock data changes between pages
- Realistic pagination controls

## Console Logging

All mock operations are logged to console with `🔧 MOCK:` prefix:
- Admin access verification
- API calls and responses
- Data loading operations

## Re-enabling Real Authentication

When backend is available:

1. **Remove URL parameter** or clear localStorage:
   ```javascript
   localStorage.removeItem('cloutbets_standalone');
   ```

2. **Uncomment original code** in admin components:
   - Look for `/* ORIGINAL CODE - COMMENTED OUT FOR STANDALONE TESTING: */`
   - Uncomment the real API calls and authentication checks

3. **Remove mock imports** and restore original imports:
   - Remove mock API imports
   - Restore real wallet imports

## File Structure

### New Files Added for Standalone Mode:
```
frontend/src/
├── contexts/
│   └── MockWalletContext.jsx    # Mock wallet provider
├── hooks/
│   └── useMockWallet.js         # Wallet adapter hook
└── services/
    └── mockApi.js               # Mock API functions
```

### Modified Files:
```
frontend/src/
├── App.jsx                      # Added standalone mode detection
├── pages/admin/
│   ├── AdminDashboard.jsx       # Mock wallet and API
│   ├── ManageUsers.jsx          # Mock wallet and API
│   ├── ManagePools.jsx          # Mock wallet and API
│   └── Analytics.jsx            # Mock wallet and API
```

## Development Notes

- **No Backend Required**: Frontend runs completely standalone
- **No Wallet Required**: No need for Phantom or other wallets
- **Realistic Testing**: Mock data provides realistic testing scenarios
- **Easy Revert**: All changes are clearly marked and commented
- **Production Safe**: Standalone mode only works in development

## Troubleshooting

### If Admin Routes Don't Work:
1. Check console for `🔧 MOCK:` messages
2. Verify standalone mode is enabled
3. Check for JavaScript errors

### If Mock Data Doesn't Load:
1. Check network tab - should show no requests
2. Look for mock API errors in console
3. Verify mock functions are imported correctly

### If Wallet Errors Occur:
1. Ensure you're using `useWalletAdapter` hook
2. Check that MockWalletProvider is wrapping the app
3. Verify standalone mode detection is working

## Next Steps

When ready to connect to real backend:
1. Remove standalone mode detection from App.jsx
2. Uncomment all original authentication code
3. Remove mock imports and restore real imports
4. Test with real wallet connection
5. Verify backend API endpoints are working

