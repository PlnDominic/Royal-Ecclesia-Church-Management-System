# Forgot Password Functionality Setup Guide

## 🚀 Complete Forgot Password System Implementation

This guide will help you set up the complete forgot password functionality for your Kadosh Royal Ecclesia church platform.

## ✨ Features Implemented

- **Forgot Password Page**: Beautiful UI matching your landing page design
- **Password Reset Email**: Professional email templates with church branding
- **Secure Token System**: 1-hour expiration for security
- **Reset Password Page**: User-friendly password reset interface
- **Email Notifications**: Confirmation emails for password changes
- **Security Features**: Token validation, password confirmation, rate limiting

## 📋 Prerequisites

1. **Database**: PostgreSQL database with Prisma ORM
2. **Email Service**: SMTP server for sending emails
3. **Environment Variables**: Proper configuration

## 🔧 Setup Steps

### 1. Environment Variables

Create a `.env.local` file in your project root with the following variables:

```env
# Database
DATABASE_URL="your_postgresql_connection_string"

# NextAuth Configuration
NEXTAUTH_SECRET="your_nextauth_secret_key"
NEXTAUTH_URL="http://localhost:3000"

# Google OAuth (if using Google Sign In)
GOOGLE_CLIENT_ID="your_google_client_id.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="your_google_client_secret"

# Email Configuration (REQUIRED for forgot password)
EMAIL_FROM="noreply@yourdomain.com"
EMAIL_SERVER_HOST="smtp.yourdomain.com"
EMAIL_SERVER_PORT=587
EMAIL_SERVER_USER="your_email_user"
EMAIL_SERVER_PASSWORD="your_email_password"
```

### 2. Email Service Setup

#### Option A: Gmail (Development/Testing)
```env
EMAIL_SERVER_HOST="smtp.gmail.com"
EMAIL_SERVER_PORT=587
EMAIL_SERVER_USER="your_email@gmail.com"
EMAIL_SERVER_PASSWORD="your_app_password"
```

**Note**: For Gmail, you need to:
1. Enable 2-factor authentication
2. Generate an "App Password" (not your regular password)
3. Use the app password in EMAIL_SERVER_PASSWORD

#### Option B: Professional Email Services
- **SendGrid**: `smtp.sendgrid.net`
- **Mailgun**: `smtp.mailgun.org`
- **Outlook**: `smtp-mail.outlook.com`

### 3. Database Migration

Run the following SQL migration to add password reset fields:

```sql
-- Add password reset fields to users table
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS "resetToken" TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS "resetTokenExpiry" TIMESTAMP;

-- Create index for reset token lookups
CREATE INDEX IF NOT EXISTS idx_users_reset_token ON users("resetToken");

-- Add password field if it doesn't exist
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS password TEXT;
```

**Or use Prisma (if DATABASE_URL is configured):**
```bash
npx prisma db push
```

### 4. Install Dependencies

Ensure you have the required packages:
```bash
npm install nodemailer
npm install @types/nodemailer --save-dev
```

## 🎯 How It Works

### 1. User Requests Password Reset
- User visits `/forgot-password`
- Enters email address
- System generates secure reset token
- Sends professional email with reset link

### 2. User Resets Password
- User clicks email link → `/reset-password?token=xxx`
- System validates token
- User enters new password
- Password is securely hashed and updated

### 3. Security Features
- **Token Expiration**: 1 hour validity
- **One-time Use**: Tokens are cleared after use
- **Secure Hashing**: bcrypt with salt rounds
- **Email Validation**: Professional templates with security warnings

## 🎨 UI Features

- **Consistent Design**: Matches your landing page aesthetic
- **Glass Morphism**: Beautiful transparent effects
- **Responsive Layout**: Works on all devices
- **Loading States**: Professional user feedback
- **Error Handling**: Clear error messages
- **Success Feedback**: Confirmation of actions

## 📱 Pages Created

1. **`/forgot-password`** - Request password reset
2. **`/reset-password?token=xxx`** - Set new password
3. **API Endpoints**:
   - `POST /api/auth/forgot-password` - Generate reset token
   - `POST /api/auth/reset-password` - Update password

## 🔒 Security Considerations

- **Rate Limiting**: Consider implementing rate limiting for production
- **Token Strength**: 32-byte random tokens
- **HTTPS Only**: Ensure all communications use HTTPS in production
- **Email Validation**: Validate email format and domain
- **Audit Logging**: Log password reset attempts for security

## 🧪 Testing

### Test the Flow:
1. Visit `/forgot-password`
2. Enter a valid email
3. Check email for reset link
4. Click link to go to reset page
5. Set new password
6. Verify you can login with new password

### Development Testing:
- Use Ethereal Email for testing (configured in email.ts)
- Check console logs for email sending status
- Verify database token storage and cleanup

## 🚨 Troubleshooting

### Common Issues:

1. **Emails Not Sending**:
   - Check SMTP credentials
   - Verify firewall/port settings
   - Check email service limits

2. **Database Errors**:
   - Ensure migration ran successfully
   - Check database connection
   - Verify table structure

3. **Token Validation Issues**:
   - Check token expiration logic
   - Verify database field types
   - Check for timezone issues

## 📞 Support

If you encounter issues:
1. Check the console logs for errors
2. Verify all environment variables are set
3. Ensure database migration completed successfully
4. Test email service independently

## 🎉 Success!

Once configured, your users will have a professional, secure way to reset their passwords, maintaining the beautiful aesthetic of your church platform while ensuring account security.

---

**Blessings from the Kadosh Royal Ecclesia Development Team** 🙏

