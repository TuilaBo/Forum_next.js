# Java Forum Frontend - Next.js Application

A modern Next.js 14 frontend for a forum system targeting Java learners, with OAuth2 authentication via Keycloak.

## Project Structure

```
src/
├── app/                          # Next.js App Router pages
│   ├── layout.tsx               # Root layout with AuthProvider
│   ├── page.tsx                 # Home page (protected) - Forum posts list
│   ├── globals.css              # Global styles
│   ├── auth/
│   │   └── callback/
│   │       └── page.tsx         # OAuth2 callback handler
│   ├── login/
│   │   └── page.tsx             # Login page
│   └── posts/
│       └── new/
│           └── page.tsx         # Create new post page (protected)
├── components/
│   └── ProtectedRoute.tsx       # Protected route wrapper component
├── context/
│   └── AuthContext.tsx          # Authentication context & provider
├── lib/
│   ├── apiClient.ts             # Axios API client with interceptors
│   ├── jwt.ts                   # JWT decode utilities
│   └── pkce.ts                  # PKCE OAuth2 utilities
└── services/
    ├── authService.ts           # Keycloak authentication service
    └── postsService.ts          # Posts API service

public/                           # Static assets
.env.local                        # Environment variables
package.json                      # Dependencies
tsconfig.json                     # TypeScript configuration
next.config.ts                    # Next.js configuration
```

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **HTTP Client**: Axios
- **Authentication**: OAuth2 / OpenID Connect (Keycloak)
- **JWT**: jwt-decode for token parsing
- **State Management**: React Context API

## Setup Instructions

### 1. Prerequisites

- Node.js 18+ 
- Keycloak running on `http://localhost:8080`
- API Gateway running on `http://localhost:8081/api`

### 2. Install Dependencies

```bash
npm install
```

This will install:
- `axios` - HTTP client
- `jwt-decode` - JWT token decoding
- All other Next.js dependencies

### 3. Configure Environment Variables

Update `.env.local` with your environment:

```env
# Keycloak Configuration
NEXT_PUBLIC_KEYCLOAK_AUTH_SERVER_URL=http://localhost:8080
NEXT_PUBLIC_KEYCLOAK_REALM=school-forum
NEXT_PUBLIC_KEYCLOAK_CLIENT_ID=forum-frontend
NEXT_PUBLIC_KEYCLOAK_REDIRECT_URI=http://localhost:3000/auth/callback

# API Gateway Configuration
NEXT_PUBLIC_API_GATEWAY_URL=http://localhost:8081/api

# Application Configuration
NEXT_PUBLIC_APP_NAME=Java Forum
```

### 4. Setup Keycloak Client

In Keycloak Admin Console:

1. Create a new client: `forum-frontend`
2. Set Access Type: `public`
3. Add Valid Redirect URI: `http://localhost:3000/auth/callback`
4. Configure Client Scopes: `openid`, `profile`, `email`
5. Enable Standard Flow Enabled
6. Disable Implicit Flow (for security)

### 5. Run Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

### 6. Build for Production

```bash
npm run build
npm start
```

## Authentication Flow

### OAuth2 Authorization Code Flow with PKCE

1. **Login Page** (`/login`)
   - User clicks "Login with Keycloak"
   - PKCE code_verifier is generated and saved to sessionStorage
   - User is redirected to Keycloak authorization endpoint

2. **Keycloak Authorization**
   - User authenticates with credentials
   - Keycloak redirects back to callback URL with authorization code

3. **Auth Callback** (`/auth/callback`)
   - Authorization code is exchanged for access token
   - PKCE code_verifier is retrieved from sessionStorage
   - Access token is decoded and stored in React Context (memory only)
   - User is redirected to home page

4. **Protected Routes**
   - Access token is stored in memory (NOT localStorage)
   - Automatically attached to API requests via Axios interceptors
   - Auto-logout on 401 responses or token expiration

## Key Features

### 1. JWT Token Management
- Tokens stored in memory only (not localStorage)
- Automatic decoding to extract user info (ID, username, roles)
- Token expiration checking
- Auto-logout on token expiration or invalid token

### 2. API Client
- Centralized Axios instance with auth interceptors
- Automatic Bearer token attachment
- 401 handling with redirect to login
- Timeout configuration (10 seconds)

### 3. Protected Routes
- `ProtectedRoute` wrapper ensures authentication
- Optional role-based access control
- Loading and unauthorized states

### 4. Role-Based Access Control
- Users can have roles: `STUDENT`, `ADMIN`, etc.
- Posts can only be created by users with `STUDENT` or `ADMIN` roles
- UI elements are hidden based on roles
- Route access is protected by role requirements

### 5. Pages

#### Home Page (`/`)
- **Protected**: Yes
- **Display**: List of forum posts with title, author, creation date
- **Features**: 
  - Shows "Create Post" button only for STUDENT/ADMIN users
  - Fetches posts from API gateway
  - Displays user profile in header
  - Logout button

#### Login Page (`/login`)
- **Protected**: No
- **Display**: Login form with Keycloak button
- **Features**: Initiates OAuth2 flow with PKCE

#### Auth Callback (`/auth/callback`)
- **Protected**: No
- **Features**: 
  - Handles OAuth2 callback
  - Exchanges code for token
  - Shows loading/error states

#### Create Post (`/posts/new`)
- **Protected**: Yes (requires STUDENT or ADMIN role)
- **Form Fields**:
  - Title (minimum 5 characters)
  - Content (minimum 20 characters)
- **Features**:
  - Form validation
  - Error handling
  - Success redirect to home page

## API Integration

### Endpoints Used

```
GET  /posts              # Fetch all posts
POST /posts              # Create new post
GET  /posts/{id}         # Fetch single post (not used in current UI)
```

### Request Example

```typescript
// Automatically includes Bearer token via interceptor
const posts = await fetchPosts();
// Header sent: Authorization: Bearer <JWT_TOKEN>
```

### Error Handling

- **401 Unauthorized**: Auto-logout and redirect to `/login`
- **Network Errors**: Caught and displayed in UI
- **Validation Errors**: Displayed with form feedback

## Development Tips

### Debug Authentication Issues

1. Check browser sessionStorage for `pkce_code_verifier`
2. Verify token in AuthContext with React DevTools
3. Check API requests in Network tab - should have `Authorization` header
4. Review Keycloak logs for token exchange issues

### Debug API Calls

1. Use browser Network tab to inspect requests/responses
2. Check API Gateway logs
3. Verify Bearer token in Authorization header

### Debug Styling

- Uses Tailwind CSS with PostCSS
- Global styles in `src/app/globals.css`
- Component-scoped styles via Tailwind classes

## Security Considerations

### ✅ Implemented

- PKCE for OAuth2 (prevents authorization code interception)
- JWT tokens stored in memory only (not accessible to XSS)
- Automatic token expiration checking
- HTTP-only cookie not used (by choice, for SPA)
- Auto-logout on 401 responses
- Secure random state generation

### ⚠️ Additional Production Considerations

- Enable HTTPS in production
- Implement refresh token rotation
- Add CSRF protection if using cookies
- Implement secure logout (invalidate tokens server-side)
- Monitor for suspicious authentication patterns
- Regular security audits

## Common Issues & Solutions

### "Token not found" error
- **Cause**: User refreshed page or closed browser
- **Solution**: JWT is stored in memory only - users must login again after page refresh

### 401 responses after login
- **Cause**: Token expired or invalid
- **Solution**: App will auto-logout and redirect to login

### API requests failing with 401
- **Cause**: Token not being sent
- **Solution**: Check if API client is initialized in page component

### Redirect loop to login
- **Cause**: Auth state not properly initialized
- **Solution**: Check AuthProvider is wrapping entire app in layout.tsx

## Testing

To test the application:

1. **Test Login Flow**
   ```
   1. Navigate to http://localhost:3000
   2. Should redirect to /login
   3. Click "Login with Keycloak"
   4. Should redirect to Keycloak login
   5. Enter credentials
   6. Should redirect to / (home page)
   7. Should display user info and posts
   ```

2. **Test Protected Routes**
   ```
   1. Try accessing /posts/new while logged out
   2. Should redirect to /login
   3. Login with non-STUDENT/ADMIN user
   4. Try accessing /posts/new
   5. Should show "Access Denied"
   ```

3. **Test Post Creation**
   ```
   1. Login as STUDENT or ADMIN
   2. Click "Create Post"
   3. Fill form with title and content
   4. Submit
   5. Should redirect to home with new post visible
   ```

## Performance Optimizations

- Next.js server components for better performance
- Client components only where needed
- Optimized re-renders with React Context
- Static generation where possible
- Image optimization (if used)

## Future Enhancements

- [ ] Refresh token implementation
- [ ] Post detail page with comments
- [ ] User profile page
- [ ] Post search and filtering
- [ ] Pagination for posts
- [ ] Real-time notifications
- [ ] Dark mode support
- [ ] Multi-language support

## License

Private - For internal use only
