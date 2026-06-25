const nodemailer = require('nodemailer');
const { SESv2Client, SendEmailCommand } = require('@aws-sdk/client-sesv2');

// who emails come from. SES needs this address verified in the console.
const FROM = process.env.FROM_EMAIL || process.env.EMAIL_FROM || 'noreply@shiftify.com';

// we only use SES once the keys are filled in. lets local dev run without them.
function sesConfigured() {
  return !!(process.env.AWS_ACCESS_SES_KEY_ID && process.env.AWS_SECRET_SES_ACCESS_KEY);
}

// build the transporter. real emails go through SES, otherwise we fall back to a
// throwaway Ethereal inbox so you can test locally without sending anything real.
const createTransporter = async () => {
  if (sesConfigured()) {
    const sesClient = new SESv2Client({
      region: process.env.AWS_REGION,
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_SES_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_SES_ACCESS_KEY
      }
    });

    // nodemailer sends through the SES client here, so the rest of the code stays the same
    return nodemailer.createTransport({
      SES: { sesClient, SendEmailCommand }
    });
  }

  const testAccount = await nodemailer.createTestAccount();
  console.log('📧 No SES keys set - using Ethereal test inbox:', testAccount.user);

  return nodemailer.createTransport({
    host: testAccount.smtp.host,
    port: testAccount.smtp.port,
    secure: testAccount.smtp.secure,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass
    }
  });
};

const sendPasswordResetEmail = async (email, resetToken, fullName) => {
  const transporter = await createTransporter();

  const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;

  const mailOptions = {
    from: FROM,
    to: email,
    subject: 'Password Reset Request - Shiftify',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #6366f1;">Password Reset Request</h2>
        <p>Hello ${fullName},</p>
        <p>You requested a password reset for your Shiftify account. Click the button below to reset your password:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetUrl}"
             style="background-color: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Reset Password
          </a>
        </div>
        <p>If the button doesn't work, copy and paste this link into your browser:</p>
        <p style="word-break: break-all; color: #6366f1;">${resetUrl}</p>
        <p><strong>This link will expire in 1 hour.</strong></p>
        <p>If you didn't request this password reset, please ignore this email.</p>
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
        <p style="color: #666; font-size: 12px;">
          This email was sent from Shiftify. Please do not reply to this email.
        </p>
      </div>
    `
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('📧 Password reset email sent:', info.messageId);

    // Ethereal gives us a preview link, SES doesn't - so only log it when present
    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
      console.log('📧 Preview email at:', previewUrl);
    }

    return { success: true, messageId: info.messageId, previewUrl };
  } catch (error) {
    console.error('❌ Error sending password reset email:', error);
    return { success: false, error: error.message };
  }
};

// generic send used by the notification jobs. callers build their own html.
const sendEmail = async (to, subject, html) => {
  const transporter = await createTransporter();

  const mailOptions = {
    from: FROM,
    to,
    subject,
    html
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('📧 Email sent:', info.messageId);

    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
      console.log('📧 Preview email at:', previewUrl);
    }

    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending email:', error);
    return { success: false, error: error.message };
  }
};

module.exports = {
  sendPasswordResetEmail,
  sendEmail
};
