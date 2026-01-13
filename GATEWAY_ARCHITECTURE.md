# API Gateway Architecture Diagram

## 📊 System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         FRONTEND (Next.js)                          │
│                     http://localhost:3000                           │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │              UI Components (React)                           │  │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │  │
│  │  │ LoginForm    │  │RegisterForm  │  │ HomePage     │ ...   │  │
│  │  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘       │  │
│  └─────────┼───────────────────┼───────────────┼────────────────┘  │
│            │                   │               │                    │
│  ┌─────────▼───────────────────▼───────────────▼────────────────┐  │
│  │           Service Layer (Abstraction)                         │  │
│  │  ┌───────────────────────┐  ┌──────────────────────┐          │  │
│  │  │ authService.ts        │  │ postsService.ts      │          │  │
│  │  ├─ login()              │  ├─ fetchPosts()        │          │  │
│  │  ├─ register()           │  ├─ createPost()        │          │  │
│  │  └─ getCurrentUser()      │  ├─ fetchPostById()     │          │  │
│  │                           │  └─ ... (more)         │          │  │
│  │  Uses:                    │  Uses:                 │          │  │
│  │  - axios                  │  - axios               │          │  │
│  │  - config.api.baseUrl     │  - config.api.baseUrl  │          │  │
│  │  - getAccessToken()       │  - getAccessToken()    │          │  │
│  └─────────┬─────────────────┴──────────┬──────────────┘          │  │
│            │                            │                         │  │
│  ┌─────────▼────────────────────────────▼──────────────────────┐  │
│  │           Configuration Layer                               │  │
│  │  ┌────────────────────────────────────────────────────┐    │  │
│  │  │ config.ts (SINGLE SOURCE OF TRUTH)                │    │  │
│  │  ├─ baseUrl: http://localhost:8088                   │    │  │
│  │  ├─ apiEndpoints.auth.login()                        │    │  │
│  │  ├─ apiEndpoints.auth.register()                     │    │  │
│  │  ├─ apiEndpoints.posts.*                             │    │  │
│  │  ├─ apiEndpoints.comments.*                          │    │  │
│  │  └─ apiEndpoints.notifications.*                     │    │  │
│  └────────────┬──────────────────────────────────────────┘    │  │
│               │                                                 │  │
│  ┌────────────▼──────────────────────────────────────────────┐ │  │
│  │           State Management                                 │ │  │
│  │  ┌──────────────────────┐  ┌──────────────────────────┐   │ │  │
│  │  │ AuthContext.tsx      │  │ localStorage.ts          │   │ │  │
│  │  ├─ user                │  ├─ accessToken            │   │ │  │
│  │  ├─ isAuthenticated     │  ├─ refreshToken          │   │ │  │
│  │  ├─ accessToken         │  └─ user                   │   │ │  │
│  │  └─ setToken()          │                            │   │ │  │
│  └────────────┬─────────────┴────────────┬───────────────┘   │ │  │
│               │                          │                    │ │  │
└───────────────┼──────────────────────────┼────────────────────┘ │
                │                          │                       │
┌───────────────▼──────────────────────────▼───────────────────────┐
│          NETWORK (HTTP/HTTPS)                                    │
│  Authorization: Bearer {token from localStorage}                 │
└───────────────┬──────────────────────────────────────────────────┘
                │
        ┌───────▼────────────────┐
        │  API GATEWAY           │
        │ http://localhost:8088  │
        ├───────────────────────┤
        │ Routing & Load Balance │
        │ Authentication        │
        │ Rate Limiting         │
        │ Request Logging       │
        └───────┬────────────────┘
                │
        ┌───────▼────────────────┐
        │  BACKEND SERVICES      │
        ├───────────────────────┤
        │ Auth Service          │
        │ Posts Service         │
        │ Comments Service      │
        │ Notifications Service │
        └───────────────────────┘
```

---

## 🔄 Request Flow - Login Example

```
1. USER
   └─→ Enters credentials on LoginForm

2. COMPONENT (LoginForm.tsx)
   └─→ Calls: login({ username, password })

3. SERVICE LAYER (authService.ts)
   │
   ├─→ axios.post(
   │   url: apiEndpoints.auth.login()  ← Uses config.api.baseUrl
   │   data: { username, password }
   │   config: {
   │     baseURL: 'http://localhost:8088',
   │     headers: { 'Content-Type': 'application/json' }
   │   }
   │ )
   │
   └─→ POST http://localhost:8088/auth/login

4. NETWORK
   └─→ HTTP Request with credentials

5. API GATEWAY (http://localhost:8088)
   └─→ Routes to Auth Service

6. BACKEND
   └─→ Validates credentials
   └─→ Returns: { accessToken, refreshToken, user }

7. RESPONSE (Back to authService.ts)
   ├─→ saveAccessToken(token)    → localStorage['accessToken']
   ├─→ saveRefreshToken(token)   → localStorage['refreshToken']
   └─→ saveUser(user)            → localStorage['user']

8. STATE MANAGEMENT (AuthContext.tsx)
   ├─→ setToken(accessToken)
   └─→ Update: user, isAuthenticated

9. COMPONENT (LoginForm.tsx)
   └─→ router.push('/') → Home Page

10. SUCCESS ✅
    └─→ User is logged in with token in localStorage
```

---

## 🔄 Request Flow - Fetch Posts Example

```
1. COMPONENT (HomePage)
   └─→ useEffect() triggers

2. STATE CHECK (AuthContext)
   └─→ accessToken exists? YES

3. SERVICE CALL (postsService.ts)
   │
   ├─→ const token = getAccessToken()  ← From localStorage
   │
   ├─→ axios.get(
   │   url: apiEndpoints.posts.list()  ← /posts
   │   config: {
   │     baseURL: 'http://localhost:8088',
   │     headers: {
   │       'Content-Type': 'application/json',
   │       'Authorization': 'Bearer ' + token
   │     }
   │   }
   │ )
   │
   └─→ GET http://localhost:8088/posts

4. NETWORK
   └─→ HTTP Request with Bearer token

5. API GATEWAY (http://localhost:8088)
   ├─→ Validates token
   └─→ Routes to Posts Service

6. BACKEND
   └─→ Returns: [{ id, title, content, ... }, ...]

7. RESPONSE (Back to postsService.ts)
   └─→ return response.data

8. COMPONENT (HomePage)
   ├─→ setPosts(data)
   └─→ Render posts list

9. SUCCESS ✅
    └─→ Posts displayed with data from gateway
```

---

## 🔐 Token Management Flow

```
AUTHENTICATION
│
├─→ Login/Register
│   │
│   ├─→ POST to gateway
│   │   (no token needed)
│   │
│   └─→ Receive: { accessToken, refreshToken, user }
│       │
│       └─→ localStorage:
│           ├─ localStorage['accessToken']
│           ├─ localStorage['refreshToken']
│           └─ localStorage['user']
│
USAGE
│
├─→ Any protected API call
│   │
│   ├─→ getAccessToken()
│   │   └─→ Read from localStorage
│   │
│   ├─→ Include in header:
│   │   Authorization: Bearer {token}
│   │
│   └─→ Send to gateway
│
LOGOUT
│
├─→ logout() called
│   │
│   └─→ clearAuthTokens()
│       ├─ localStorage.removeItem('accessToken')
│       ├─ localStorage.removeItem('refreshToken')
│       └─ localStorage.removeItem('user')
│
PERSISTENCE
│
├─→ Page refresh
│   │
│   └─→ AuthContext initializes
│       ├─ getAccessToken()  ← From localStorage
│       ├─ getRefreshToken() ← From localStorage
│       └─ getUser()         ← From localStorage
│       └─ User stays logged in! ✅
```

---

## 📍 All Endpoints Mapping

```
GATEWAY: http://localhost:8088

Authentication
├─ POST   /auth/register      ← RegisterForm → authService.register()
├─ POST   /auth/login         ← LoginForm → authService.login()
└─ GET    /users/me           ← HomePage → authService.getCurrentUser()

Posts
├─ GET    /posts              ← HomePage → postsService.fetchPosts()
├─ POST   /posts              ← CreatePostPage → postsService.createPost()
├─ GET    /posts/{id}         ← PostDetail → postsService.fetchPostById()
├─ PUT    /posts/{id}         ← EditPost → postsService.updatePost()
└─ DELETE /posts/{id}         ← (Delete action) → postsService.deletePost()

Comments
└─ GET    /comments/post/{id} ← PostDetail → postsService.fetchCommentsByPost()

Notifications
└─ GET    /notifications      ← Navbar → postsService.fetchNotifications()
```

---

## ✅ Key Principles

1. **Single Gateway URL**
   - All API calls → http://localhost:8088
   - Configured in one place (config.ts)
   - Easy to change in future

2. **Centralized Service Layer**
   - Components never call API directly
   - All logic in services
   - Consistent error handling

3. **Token Management**
   - Tokens in localStorage
   - Automatically loaded on startup
   - Automatically included in headers
   - Cleared on logout

4. **Configuration as Source of Truth**
   - config.ts defines all endpoints
   - apiEndpoints object for convenience
   - Environment variables for flexibility

5. **Separation of Concerns**
   - Components: UI only
   - Services: API logic
   - Context: State management
   - Config: Configuration

---

## 🎯 Summary

```
FRONTEND (localhost:3000)
        ↓ (User Action)
   COMPONENT (UI)
        ↓ (Call function)
   SERVICE (Business Logic)
        ↓ (HTTP Request)
CONFIG (config.api.baseUrl)
        ↓ (http://localhost:8088)
  GATEWAY
        ↓
  BACKEND
        ↓ (Response)
LOCALSTORAGE (Save token)
        ↓
STATE (AuthContext)
        ↓
  COMPONENT (Display)
```

All ✅ Properly architected and centralized through the gateway!
