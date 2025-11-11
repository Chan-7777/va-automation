const nodemailer = require('nodemailer');

class EmailSender {
  constructor() {
    // Create Gmail SMTP transporter
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.YOUR_EMAIL,
        pass: process.env.GMAIL_APP_PASSWORD
      }
    });
  }

  async sendEmail(to, subject, text) {
    try {
      const info = await this.transporter.sendMail({
        from: `${process.env.YOUR_NAME} <${process.env.YOUR_EMAIL}>`,
        to,
        subject,
        text,
        replyTo: process.env.YOUR_EMAIL
      });

      console.log('Email sent successfully:', info.messageId);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error('Email error:', error);
      return { success: false, error: error.message };
    }
  }
}

module.exports = new EmailSender();
