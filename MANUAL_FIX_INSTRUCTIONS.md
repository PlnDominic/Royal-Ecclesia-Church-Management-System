# Manual Fixes Required for Members

## 1. Fix in `lib/hooks/use-members.ts`

### Line 77-91: Update the select query to include email, address, and member id

**Find this:**
```typescript
        .select(`
          id,
          first_name,
          last_name,
          role,
          phone,
          is_active,
          last_login_at,
          date_of_birth,
          created_at,
          members (
            membership_date,
            marital_status,
            emergency_contact,
            emergency_phone
          )
        `)
```

**Replace with:**
```typescript
        .select(`
          id,
          first_name,
          last_name,
          email,
          role,
          phone,
          address,
          is_active,
          last_login_at,
          date_of_birth,
          created_at,
          members (
            id,
            membership_date,
            marital_status,
            emergency_contact,
            emergency_phone
          )
        `)
```

## 2. Fix in `app/members/[id]/page.tsx`

### Line 55: Update member detail query to include members table data

**Find this (around line 55):**
```typescript
      const { data: memberData, error: memberError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', memberId)
        .single()
```

**Replace with:**
```typescript
      const { data: memberData, error: memberError } = await supabase
        .from('profiles')
        .select(`
          *,
          members (
            id,
            membership_date,
            marital_status,
            emergency_contact,
            emergency_phone
          )
        `)
        .eq('id', memberId)
        .single()
```

### Line 182: Update member_number reference

**Find this (around line 182):**
```typescript
            <p className="text-muted-foreground">Member #{member.member_number || 'N/A'}</p>
```

**Replace with:**
```typescript
            <p className="text-muted-foreground">Member #{generateMemberNumber(member.members?.[0]?.id || member.id)}</p>
```

### Add helper function at the top of the file (after imports):
```typescript
function generateMemberNumber(id: string): string {
  const shortId = id.replace(/-/g, '').substring(0, 8).toUpperCase()
  return `KRE${shortId}`
}
```

### Line 246: Fix marital status display

**Find this (around line 246):**
```typescript
                  <p className="text-sm capitalize">{member.marital_status || 'Not provided'}</p>
```

**Replace with:**
```typescript
                  <p className="text-sm capitalize">{(member.members?.[0]?.marital_status || 'Not provided').toLowerCase()}</p>
```

## Changes Already Applied

✅ Added `memberNumber` field to Member interface
✅ Added `generateMemberNumber()` function to use-members.ts
✅ Updated member mapping to include memberNumber in the list
✅ Added Avatar component to members page for profile pictures
✅ Removed Portal button from actions column

## Summary

These fixes will:
1. Display email addresses in the member directory
2. Show unique member IDs (format: KRExxxxxxxx)
3. Display marital status correctly in member profiles
4. Profile pictures already display with avatars showing initials
