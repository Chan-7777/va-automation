const nodemailer = require('nodemailer');

class GmailSender {
  constructor() {
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD
      }
    });
  }

  async sendEmail(to, subject, text) {
    try {
      await this.transporter.sendMail({
        from: process.env.GMAIL_USER,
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

module.exports = new GmailSender();
