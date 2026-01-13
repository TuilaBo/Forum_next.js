## 🚀 QUICK START GUIDE

### Installation (30 seconds)

```bash
cd d:\Desktop\CV_frontend\my-next-app
npm install
npm run dev
```

### Open Browser
```
http://localhost:3000
→ Redirects to /login
→ Click "Login with Keycloak"
→ Authenticate
→ View forum
```

---

## 📱 Pages & Routes

| Route | Purpose | Protected | Role Required |
|-------|---------|-----------|---------------|
| `/` | Home (Posts List) | ✅ Yes | - |
| `/login` | Login Form | ❌ No | - |
| `/auth/callback` | OAuth Callback | ❌ No | - |
| `/posts/new` | Create Post | ✅ Yes | STUDENT, ADMIN |

---

## 🔧 Configuration

### File: `.env.local`

```env
NEXT_PUBLIC_KEYCLOAK_AUTH_SERVER_URL=http://localhost:8080
NEXT_PUBLIC_KEYCLOAK_REALM=school-forum
NEXT_PUBLIC_KEYCLOAK_CLIENT_ID=forum-frontend
NEXT_PUBLIC_KEYCLOAK_REDIRECT_URI=http://localhost:3000/auth/callback
NEXT_PUBLIC_API_GATEWAY_URL=http://localhost:8081/api
```

---

## 🎯 Key Features

✅ **PKCE OAuth2** - Secure authorization code flow
✅ **In-Memory Tokens** - No localStorage (XSS safe)
✅ **Auto-Logout** - On 401 or expiration
✅ **Role-Based UI** - STUDENT/ADMIN gated features
✅ **Form Validation** - Min length checks
✅ **Error Handling** - User-friendly messages
✅ **Responsive** - Works on mobile/tablet/desktop

---

## 📁 Important Files

### Authentication
- `src/services/authService.ts` - Keycloak login
- `src/context/AuthContext.tsx` - Auth state
- `src/lib/pkce.ts` - PKCE implementation
- `src/lib/jwt.ts` - Token utilities

### API
- `src/lib/apiClient.ts` - Axios client
- `src/services/postsService.ts` - Posts API

### Pages
- `src/app/page.tsx` - Home page
- `src/app/login/page.tsx` - Login page
- `src/app/posts/new/page.tsx` - Create post

### Components
- `src/components/ProtectedRoute.tsx` - Route protection

---

## 🧪 Test Checklist

- [ ] Login page loads
- [ ] Keycloak login works
- [ ] Posts display on home
- [ ] Can create new post
- [ ] Logout button works
- [ ] Protected routes redirect
- [ ] API calls include Bearer token

---

## 🔐 Security

✅ PKCE for OAuth2
✅ Memory-only tokens
✅ Automatic expiration checking
✅ 401 response handling
✅ No hardcoded secrets
✅ Environment variables

---

## 📊 Tech Stack

- Next.js 14 (App Router)
- TypeScript (strict)
- Tailwind CSS v4
- Axios
- jwt-decode
- Keycloak (OAuth2)

---

## 📚 Documentation

- **README.md** - Start here
- **SETUP.md** - Complete guide
- **ARCHITECTURE.md** - Technical details
- **NAVIGATION_MAP.md** - Flow diagrams

---

## 🆘 Troubleshooting

**Can't login?**
- Check Keycloak URL in .env.local
- Verify client ID in Keycloak
- Check redirect URI matches exactly

**Posts not loading?**
- Check API Gateway URL in .env.local
- Verify token in Network tab (Authorization header)
- Check API Gateway logs

**Page loses login on refresh?**
- Expected! Tokens stored in memory only
- Users must login again after refresh

**401 errors?**
- Token may be expired
- User must login again
- Auto-logout should redirect to /login

---

## 📞 Key Contacts

- **Keycloak:** http://localhost:8080/admin/
- **API Gateway:** http://localhost:8081/api
- **Frontend:** http://localhost:3000

---

**Status: ✅ READY TO USE**

Everything is implemented and documented. Start with `npm run dev` and test the login flow!
