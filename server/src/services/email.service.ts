import transporter from '../config/nodemailer';

const FROM = process.env.EMAIL_FROM || 'TaskForge <noreply@taskforge.app>';
const APP_URL = process.env.CLIENT_URL || 'http://localhost:5173';

const baseStyle = `
  font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  background: #f7f9fb;
  padding: 40px 20px;
`;

const cardStyle = `
  max-width: 560px;
  margin: 0 auto;
  background: #ffffff;
  border-radius: 12px;
  border: 1px solid rgba(115,118,134,0.15);
  overflow: hidden;
  box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);
`;

const headerStyle = `
  background: #004ac6;
  padding: 24px 32px;
  text-align: center;
`;

const bodyStyle = `
  padding: 32px;
  color: #191c1e;
`;

const buttonStyle = `
  display: inline-block;
  background: #004ac6;
  color: #ffffff;
  text-decoration: none;
  padding: 12px 28px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 14px;
  margin-top: 24px;
`;

class EmailService {
  private async sendEmail(to: string, subject: string, html: string): Promise<void> {
    if (process.env.NODE_ENV === 'test') return;
    if (!process.env.EMAIL_USER) {
      console.log(`[Email DEV] To: ${to} | Subject: ${subject}`);
      return;
    }
    await transporter.sendMail({ from: FROM, to, subject, html });
  }

  async sendVerificationEmail(
    to: string,
    name: string,
    token: string
  ): Promise<void> {
    const verifyUrl = `${APP_URL}/auth/verify-email?token=${token}`;
    const html = `
      <div style="${baseStyle}">
        <div style="${cardStyle}">
          <div style="${headerStyle}">
            <h1 style="margin:0;color:#ffffff;font-size:22px;font-weight:700;">TaskForge</h1>
          </div>
          <div style="${bodyStyle}">
            <h2 style="margin-top:0;font-size:20px;">Verify your email, ${name.split(' ')[0]}!</h2>
            <p style="color:#434655;line-height:1.6;">
              Thanks for joining TaskForge. Please verify your email address to unlock all features.
            </p>
            <p style="text-align:center;">
              <a href="${verifyUrl}" style="${buttonStyle}">Verify Email Address</a>
            </p>
            <p style="color:#737686;font-size:13px;margin-top:24px;">
              This link expires in 24 hours. If you didn't create an account, you can safely ignore this email.
            </p>
          </div>
        </div>
      </div>
    `;
    await this.sendEmail(to, 'Verify your TaskForge account', html);
  }

  async sendPasswordResetEmail(
    to: string,
    name: string,
    token: string
  ): Promise<void> {
    const resetUrl = `${APP_URL}/auth/reset-password?token=${token}`;
    const html = `
      <div style="${baseStyle}">
        <div style="${cardStyle}">
          <div style="${headerStyle}">
            <h1 style="margin:0;color:#ffffff;font-size:22px;font-weight:700;">TaskForge</h1>
          </div>
          <div style="${bodyStyle}">
            <h2 style="margin-top:0;font-size:20px;">Reset your password</h2>
            <p style="color:#434655;line-height:1.6;">
              Hi ${name.split(' ')[0]}, we received a request to reset your TaskForge password.
            </p>
            <p style="text-align:center;">
              <a href="${resetUrl}" style="${buttonStyle}">Reset Password</a>
            </p>
            <p style="color:#737686;font-size:13px;margin-top:24px;">
              This link expires in 10 minutes. If you didn't request this, please ignore this email — your password won't change.
            </p>
          </div>
        </div>
      </div>
    `;
    await this.sendEmail(to, 'Reset your TaskForge password', html);
  }

  async sendInvitationEmail(
    to: string,
    inviterName: string,
    workspaceName: string,
    inviteLink: string
  ): Promise<void> {
    const html = `
      <div style="${baseStyle}">
        <div style="${cardStyle}">
          <div style="${headerStyle}">
            <h1 style="margin:0;color:#ffffff;font-size:22px;font-weight:700;">TaskForge</h1>
          </div>
          <div style="${bodyStyle}">
            <h2 style="margin-top:0;font-size:20px;">You've been invited!</h2>
            <p style="color:#434655;line-height:1.6;">
              <strong>${inviterName}</strong> has invited you to join the <strong>${workspaceName}</strong> workspace on TaskForge.
            </p>
            <p style="text-align:center;">
              <a href="${inviteLink}" style="${buttonStyle}">Accept Invitation</a>
            </p>
          </div>
        </div>
      </div>
    `;
    await this.sendEmail(
      to,
      `${inviterName} invited you to ${workspaceName} on TaskForge`,
      html
    );
  }

  async sendDeadlineReminderEmail(
    to: string,
    name: string,
    taskTitle: string,
    dueDate: string,
    taskLink: string
  ): Promise<void> {
    const html = `
      <div style="${baseStyle}">
        <div style="${cardStyle}">
          <div style="${headerStyle}">
            <h1 style="margin:0;color:#ffffff;font-size:22px;font-weight:700;">TaskForge</h1>
          </div>
          <div style="${bodyStyle}">
            <h2 style="margin-top:0;font-size:20px;">⏰ Deadline approaching</h2>
            <p style="color:#434655;line-height:1.6;">
              Hi ${name.split(' ')[0]}, this is a reminder that the task <strong>"${taskTitle}"</strong> is due on <strong>${dueDate}</strong>.
            </p>
            <p style="text-align:center;">
              <a href="${taskLink}" style="${buttonStyle}">View Task</a>
            </p>
          </div>
        </div>
      </div>
    `;
    await this.sendEmail(to, `Deadline reminder: ${taskTitle}`, html);
  }
}

export default new EmailService();
