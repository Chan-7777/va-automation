const { Resend } = require('resend');

class EmailSender {
  constructor() {
    this.resend = new Resend(process.env.RESEND_API_KEY);
  }

  async sendEmail(to, subject, text) {
    try {
      await this.resend.emails.send({
        from: `${process.env.YOUR_NAME} <onboarding@resend.dev>`,
        to,
        subject,
        text
      });
      return { success: true };
    } catch (error) {
      console.error('Email error:', error);
      return { success: false, error };
    }
  }
}

module.exports = new EmailSender();
