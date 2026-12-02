# Authentication integration

Development defaults to the existing Axios mock adapter. Set `VITE_USE_MOCK=true` to opt in explicitly. Real integration uses `VITE_USE_MOCK=false` and an explicit `VITE_API_BASE_URL`. Configure paths under `VITE_AUTH_*` in the environment. The routes and payloads below are provisional client contracts.

| Action | Default path and method | Request | Response |
| --- | --- | --- | --- |
| Sign in | POST /auth/login | email or phone, password | accessToken, optional refreshToken, user |
| Register | POST /auth/register | fullName, email or phone, password | user, optional session tokens or verification challenge |
| Current user | GET /auth/me | Authorization bearer token | user |
| Refresh | POST /auth/refresh | optional refreshToken, credentials-enabled request | accessToken, optional refreshToken and user |
| Sign out | POST /auth/logout | optional refreshToken, credentials-enabled request | 204 |
| Request recovery | POST /auth/forgot-password | identifier, identifierType | Accepted response for both known and unknown accounts |
| Reset password | POST /auth/reset-password | token, password | 204 |
| Verify account | POST /auth/verify | challengeId, code | 204 |
| Resend verification | POST /auth/resend-verification | challengeId, or identifier and identifierType | verification challenge with id |

The client accepts a direct payload or a `data` wrapper. Agree on the final user and role fields and on error codes before enabling real traffic. The mock uses `INVALID_CREDENTIALS`, `ACCOUNT_EXISTS`, `ACCOUNT_UNVERIFIED`, `SESSION_EXPIRED` and expired/invalid challenge errors. Recovery and verification deliver a demo link or code inside the UI only in mock mode. The real server should deliver those via the agreed email/SMS channel, enforce retry limits and invalidate used challenges.

The mock stores a profile snapshot and 30-minute expiry in `sessionStorage` to restore the active tab after refresh. Mock registrations, changed passwords and pending challenges live in memory. Refreshing a signed-out tab restores fixture credentials. Neither passwords nor bearer tokens are persisted by the client. The real flow keeps tokens in memory and stores only a session marker in the tab. Agree on refresh cookie, CSRF, CORS and credential settings with the backend, then update the adapter normalization in `api/authApi.js`. Server-side authorization is required for every protected API request.

Fixture account emails are `reem@example.com`, `nour@example.com`, `sara@example.com`, `admin@example.com`, `delivery@example.com` and `delivery2@example.com`. Their mock password is `loopie123`. Use synthetic data when testing.
