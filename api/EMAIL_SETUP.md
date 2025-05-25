# Email Configuration for Password Reset

This document explains how to configure email sending for the forgot password functionality.

## Development Mode

In development mode, the application uses **Ethereal Email** (a fake SMTP service) for testing. No additional configuration is needed. All emails will be captured and can be viewed at https://ethereal.email.

## Production Mode

For production, you need to configure a real email service. Add these environment variables to your `.env` file:

```env
# Email Configuration
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
EMAIL_FROM=noreply@yourcompany.com
CLIENT_URL=https://yourdomain.com
```

### Gmail Setup

1. Enable 2-factor authentication on your Gmail account
2. Generate an App Password:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate a password for "Mail"
   - Use this password in `EMAIL_PASS`

### Other Email Services

You can use other services like:
- **SendGrid**: Set `EMAIL_SERVICE=sendgrid` and configure SMTP
- **AWS SES**: Set `EMAIL_SERVICE=ses` and configure SMTP
- **Mailgun**: Set `EMAIL_SERVICE=mailgun` and configure SMTP

### Custom SMTP

For custom SMTP servers, modify `api/config/email.js`:

```javascript
return nodemailer.createTransporter({
  host: 'your-smtp-host.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});
```

## Testing

1. Start your server: `npm start`
2. Go to `/forgot-password` in your frontend
3. Enter an email address
4. Check the console logs for email sending status
5. In development, check Ethereal Email for the test email

## Security Notes

- Never commit your `.env` file with real credentials
- Use app passwords, not your actual email password
- Consider using dedicated email services for production
- The reset token expires after 1 hour for security 