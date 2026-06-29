import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.EMAIL_PORT || '587'),
  secure: process.env.EMAIL_SECURE === 'true',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const verifyEmailConnection = async (): Promise<void> => {
  if (process.env.NODE_ENV === 'production') {
    try {
      await transporter.verify();
      console.log('✅ Email service ready');
    } catch (err) {
      console.warn('⚠️  Email service not configured:', err);
    }
  }
};

export default transporter;
