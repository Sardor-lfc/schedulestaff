# Real Email Setup Guide

Follow these steps to enable real email sending for password reset functionality.

## Step 1: Create .env File

Create a file named `.env` in the `api` folder with these contents:

```env
# Database
MONGODB_URI=mongodb://localhost:27017/schedulestaff

# JWT Secret
JWT_SECRET=dgdgdgrgdrgdrgddr

# Session Secret
SESSION_SECRET=your-session-secret-key

# CORS Origin
SERVER_CORS_ORIGIN=http://localhost:3000

# Client URL (for password reset links)
CLIENT_URL=http://localhost:3000

# Email Configuration (CHANGE THESE VALUES)
NODE_ENV=production
EMAIL_SERVICE=gmail
EMAIL_USER=your-actual-email@gmail.com
EMAIL_PASS=your-app-password-here
EMAIL_FROM=noreply@shiftify.com

# OpenAI API Key (if using AI features)
OPENAI_API_KEY=your-openai-api-key
```

## Step 2: Gmail Setup (Recommended)

### 2.1 Enable 2-Factor Authentication
1. Go to your Google Account settings
2. Click on "Security" in the left sidebar
3. Under "Signing in to Google", click "2-Step Verification"
4. Follow the setup process

### 2.2 Generate App Password
1. In Google Account settings → Security
2. Under "Signing in to Google", click "2-Step Verification"
3. Scroll down and click "App passwords"
4. Select "Mail" as the app
5. Select "Other" as the device and name it "Shiftify"
6. Copy the 16-character password (e.g., "abcd efgh ijkl mnop")
7. Use this password in your `.env` file as `EMAIL_PASS`

### 2.3 Update .env File
```env
EMAIL_USER=youremail@gmail.com
EMAIL_PASS=abcd efgh ijkl mnop
```

## Step 3: Alternative Email Services

### Option A: SendGrid (Professional)
```env
EMAIL_SERVICE=sendgrid
EMAIL_USER=apikey
EMAIL_PASS=your-sendgrid-api-key
```

### Option B: Outlook/Hotmail
```env
EMAIL_SERVICE=hotmail
EMAIL_USER=youremail@outlook.com
EMAIL_PASS=your-app-password
```

### Option C: Custom SMTP
Edit `api/config/email.js` and replace the production configuration:
```javascript
return nodemailer.createTransport({
  host: 'your-smtp-server.com',
  port: 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});
```

## Step 4: Test Real Email

1. **Restart your server** after creating/updating .env:
   ```bash
   cd api
   node server.js
   ```

2. **Test with a real email**:
   - Go to `/forgot-password`
   - Enter your actual email address
   - Check your email inbox (and spam folder)

3. **Complete the flow**:
   - Click the reset link in your email
   - Set a new password
   - Login with the new password

## Step 5: Update User Emails

Make sure your users have email addresses in the database. You can update existing users:

```javascript
// In MongoDB or through your app
db.users.updateMany(
  { email: { $exists: false } },
  { $set: { email: "user@example.com" } }
);
```

## Troubleshooting

### Common Issues:

1. **"Invalid credentials" error**:
   - Make sure you're using an App Password, not your regular password
   - Check that 2FA is enabled

2. **"Less secure app access" error**:
   - Use App Passwords instead of enabling less secure apps

3. **Emails going to spam**:
   - Use a professional email service like SendGrid
   - Set up SPF/DKIM records for your domain

4. **Connection timeout**:
   - Check your firewall settings
   - Try port 465 with `secure: true`

### Testing Commands:

```bash
# Test email configuration
node -e "
const { sendPasswordResetEmail } = require('./config/email');
sendPasswordResetEmail('test@example.com', 'test-token', 'Test User')
  .then(result => console.log('Result:', result))
  .catch(err => console.error('Error:', err));
"
```

## Security Notes

- Never commit your `.env` file to version control
- Use App Passwords, not your main email password
- Consider using dedicated email services for production
- Monitor email sending limits (Gmail: 500/day for free accounts)

## Production Recommendations

For production applications, consider:
- **SendGrid**: 100 emails/day free, then paid plans
- **AWS SES**: Very cheap, reliable
- **Mailgun**: Good for developers
- **Postmark**: Excellent deliverability

These services provide better deliverability, analytics, and higher sending limits than Gmail. 