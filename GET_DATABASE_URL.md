# How to Get the Correct DATABASE_URL from Supabase

## The Issue
External database connections to Supabase need the correct connection string with pooler support.

---

## Steps to Get Your DATABASE_URL

### 1. Go to Supabase Dashboard
- Open: https://supabase.com/dashboard
- Select your project: **xcbrpksietgrzlkmhgut**

### 2. Navigate to Database Settings
- Click **Settings** (gear icon) in the left sidebar
- Click **Database**
- Scroll down to **Connection string** section

### 3. Get the Connection Pooler URL
Look for the connection string labeled **"Connection pooling"** or **"Session mode"**

It should look like:
```
postgresql://postgres.[PROJECT-REF]:[PASSWORD]@[POOLER-HOST]:6543/postgres
```

**Important**: Make sure you select:
- ✅ **Session mode** or **Transaction mode** (both use pooler)
- ✅ Port **6543** (not 5432)
- ❌ NOT "Direct connection" (that's what's failing)

### 4. Copy the Full URL

You should see something like:
```
postgresql://postgres.xcbrpksietgrzlkmhgut:[YOUR-PASSWORD]@aws-0-[region].pooler.supabase.com:6543/postgres
```

### 5. Update Your .env.local File

Replace the existing DATABASE_URL with the one you copied.

**Important**: 
- If your password contains special characters like `#`, encode them:
  - `#` becomes `%23`
  - `@` becomes `%40`
  - `!` becomes `%21`

Your final DATABASE_URL should look like:
```env
DATABASE_URL="postgresql://postgres.xcbrpksietgrzlkmhgut:Kadosh1234%23@aws-0-[region].pooler.supabase.com:6543/postgres?pgbouncer=true"
```

### 6. Also Update .env File

Make sure to update both `.env.local` AND `.env` with the same DATABASE_URL.

---

## Alternative: Use Transaction Mode for Prisma

If Session mode doesn't work with Prisma, get the **Transaction mode** connection string:

```
postgresql://postgres.[PROJECT-REF]:[PASSWORD]@[POOLER-HOST]:6543/postgres?pgbouncer=true&connection_limit=1
```

---

## After Updating DATABASE_URL

Test the connection:
```bash
npx prisma validate
npx prisma db pull
```

---

## Common Issues

### "Tenant or user not found"
- ❌ Wrong region in the pooler URL
- ❌ Wrong project reference
- ✅ Get the exact URL from Supabase dashboard

### "Can't reach database server"
- ❌ Using direct connection (port 5432)
- ✅ Use connection pooler (port 6543)

### "Authentication failed"
- ❌ Password not URL-encoded
- ❌ Wrong password
- ✅ Check password in Supabase settings

---

## Screenshot Locations

In your Supabase dashboard:
1. **Settings** → **Database** → **Connection string**
2. Toggle to show **"Connection pooling"**
3. Select **"Session mode"** from dropdown
4. Copy the full connection string
5. Replace `[YOUR-PASSWORD]` with: `Kadosh1234%23`

---

## Quick Test

After updating, run:
```bash
cd "C:\Users\hp\Desktop\Developments\Kadosh Royal Ecclesia\kre-church-platform"
npx prisma db pull
```

Should show: "Introspecting based on datasource" and list your tables.

---

**Next**: Once you have the correct URL, update both `.env` and `.env.local` files, then run `npx prisma db pull`.
