import nodemailer from 'nodemailer'

// Create email transporter
const createTransporter = () => {
  // For development, use a test account or local setup
  if (process.env.NODE_ENV === 'development') {
    // You can use Ethereal for testing
    return nodemailer.createTransporter({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: 'ethereal.user@ethereal.email',
        pass: 'ethereal.pass'
      }
    })
  }

  // Production email configuration
  return nodemailer.createTransporter({
    host: process.env.EMAIL_SERVER_HOST,
    port: parseInt(process.env.EMAIL_SERVER_PORT || '587'),
    secure: process.env.EMAIL_SERVER_PORT === '465',
    auth: {
      user: process.env.EMAIL_SERVER_USER,
      pass: process.env.EMAIL_SERVER_PASSWORD,
    },
  })
}

interface SendPasswordResetEmailOptions {
  to: string
  firstName: string
  resetUrl: string
}

export async function sendPasswordResetEmail({
  to,
  firstName,
  resetUrl,
}: SendPasswordResetEmailOptions) {
  const transporter = createTransporter()

  const mailOptions = {
    from: process.env.EMAIL_FROM || 'noreply@kadoshroyal.org',
    to,
    subject: 'Reset Your Password - Kadosh Royal Ecclesia',
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Reset Your Password</title>
          <style>
            body {
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .header {
              text-align: center;
              padding: 30px 0;
              border-bottom: 3px solid #2563eb;
              margin-bottom: 30px;
            }
            .logo {
              font-size: 28px;
              font-weight: bold;
              color: #2563eb;
              margin-bottom: 10px;
            }
            .subtitle {
              color: #666;
              font-size: 14px;
              text-transform: uppercase;
              letter-spacing: 1px;
            }
            .content {
              padding: 20px 0;
            }
            .reset-button {
              display: inline-block;
              background-color: #2563eb;
              color: white;
              padding: 15px 30px;
              text-decoration: none;
              border-radius: 50px;
              font-weight: bold;
              margin: 20px 0;
            }
            .footer {
              margin-top: 40px;
              padding-top: 20px;
              border-top: 1px solid #eee;
              font-size: 12px;
              color: #666;
              text-align: center;
            }
            .warning {
              background-color: #fef3cd;
              border: 1px solid #fecaca;
              color: #92400e;
              padding: 15px;
              border-radius: 5px;
              margin: 20px 0;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo">Kadosh Royal®</div>
            <div class="subtitle">ECCLESIA</div>
          </div>
          
          <div class="content">
            <h2>Password Reset Request</h2>
            <p>Hello ${firstName},</p>
            
            <p>We received a request to reset your password for your Kadosh Royal Ecclesia account. If you made this request, click the button below to reset your password:</p>
            
            <div style="text-align: center;">
              <a href="${resetUrl}" class="reset-button">Reset My Password</a>
            </div>
            
            <p>This link will expire in 1 hour for security reasons.</p>
            
            <div class="warning">
              <strong>Important:</strong> If you didn't request this password reset, please ignore this email. Your password will remain unchanged.
            </div>
            
            <p>If the button above doesn't work, you can copy and paste the following link into your browser:</p>
            <p style="word-break: break-all; color: #2563eb;">${resetUrl}</p>
            
            <p>If you have any questions or need assistance, please contact your church administrator.</p>
            
            <p>Blessings,<br>The Kadosh Royal Ecclesia Team</p>
          </div>
          
          <div class="footer">
            <p>This email was sent from Kadosh Royal Ecclesia Church Management Platform.</p>
            <p>Please do not reply to this email.</p>
          </div>
        </body>
      </html>
    `,
    text: `
      Password Reset Request - Kadosh Royal Ecclesia
      
      Hello ${firstName},
      
      We received a request to reset your password for your Kadosh Royal Ecclesia account.
      
      To reset your password, click the following link:
      ${resetUrl}
      
      This link will expire in 1 hour for security reasons.
      
      If you didn't request this password reset, please ignore this email.
      
      If you have any questions, please contact your church administrator.
      
      Blessings,
      The Kadosh Royal Ecclesia Team
    `
  }

  try {
    const info = await transporter.sendMail(mailOptions)
    console.log('Password reset email sent:', info.messageId)
    return { success: true, messageId: info.messageId }
  } catch (error) {
    console.error('Error sending password reset email:', error)
    throw new Error('Failed to send password reset email')
  }
}

export async function sendPasswordChangeConfirmationEmail({
  to,
  firstName,
}: {
  to: string
  firstName: string
}) {
  const transporter = createTransporter()

  const mailOptions = {
    from: process.env.EMAIL_FROM || 'noreply@kadoshroyal.org',
    to,
    subject: 'Password Changed Successfully - Kadosh Royal Ecclesia',
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Password Changed</title>
          <style>
            body {
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .header {
              text-align: center;
              padding: 30px 0;
              border-bottom: 3px solid #16a34a;
              margin-bottom: 30px;
            }
            .logo {
              font-size: 28px;
              font-weight: bold;
              color: #16a34a;
              margin-bottom: 10px;
            }
            .subtitle {
              color: #666;
              font-size: 14px;
              text-transform: uppercase;
              letter-spacing: 1px;
            }
            .content {
              padding: 20px 0;
            }
            .success-icon {
              text-align: center;
              font-size: 48px;
              color: #16a34a;
              margin: 20px 0;
            }
            .footer {
              margin-top: 40px;
              padding-top: 20px;
              border-top: 1px solid #eee;
              font-size: 12px;
              color: #666;
              text-align: center;
            }
            .contact-support {
              background-color: #fef3cd;
              border: 1px solid #fecaca;
              color: #92400e;
              padding: 15px;
              border-radius: 5px;
              margin: 20px 0;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo">Kadosh Royal®</div>
            <div class="subtitle">ECCLESIA</div>
          </div>
          
          <div class="content">
            <div class="success-icon">✓</div>
            <h2 style="text-align: center; color: #16a34a;">Password Changed Successfully</h2>
            
            <p>Hello ${firstName},</p>
            
            <p>Your password has been successfully changed for your Kadosh Royal Ecclesia account.</p>
            
            <p>If you made this change, no further action is required.</p>
            
            <div class="contact-support">
              <strong>Didn't change your password?</strong><br>
              If you didn't make this change, please contact your church administrator immediately to secure your account.
            </div>
            
            <p>For your security, we recommend:</p>
            <ul>
              <li>Using a strong, unique password</li>
              <li>Not sharing your login credentials</li>
              <li>Logging out when using shared computers</li>
            </ul>
            
            <p>Blessings,<br>The Kadosh Royal Ecclesia Team</p>
          </div>
          
          <div class="footer">
            <p>This email was sent from Kadosh Royal Ecclesia Church Management Platform.</p>
            <p>Please do not reply to this email.</p>
          </div>
        </body>
      </html>
    `,
    text: `
      Password Changed Successfully - Kadosh Royal Ecclesia
      
      Hello ${firstName},
      
      Your password has been successfully changed for your Kadosh Royal Ecclesia account.
      
      If you made this change, no further action is required.
      
      If you didn't make this change, please contact your church administrator immediately.
      
      Blessings,
      The Kadosh Royal Ecclesia Team
    `
  }

  try {
    const info = await transporter.sendMail(mailOptions)
    console.log('Password change confirmation email sent:', info.messageId)
    return { success: true, messageId: info.messageId }
  } catch (error) {
    console.error('Error sending password change confirmation email:', error)
    throw new Error('Failed to send password change confirmation email')
  }
}

