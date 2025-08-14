const nodemailer = require('nodemailer');
const path = require('path');
const fs = require('fs').promises;

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: process.env.SMTP_PORT || 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER || 'test@example.com',
        pass: process.env.SMTP_PASS || 'testpass',
      },
    });
  }

  async sendEmail(to, subject, html, text = null) {
    try {
      const mailOptions = {
        from: `"CarRental" <${process.env.SMTP_USER}>`,
        to,
        subject,
        html,
        text: text || this.stripHtml(html),
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log('Email sent: %s', info.messageId);
      return info;
    } catch (error) {
      console.error('Email sending failed:', error);
      throw error;
    }
  }

  async sendWelcomeEmail(user) {
    const subject = 'Welcome to CarRental!';
    const html = await this.loadTemplate('welcome', {
      name: user.name,
      email: user.email,
    });
    
    return this.sendEmail(user.email, subject, html);
  }

  async sendBookingConfirmation(booking, user, car) {
    const subject = 'Booking Confirmed - CarRental';
    const html = await this.loadTemplate('booking-confirmation', {
      name: user.name,
      bookingId: booking._id,
      carName: `${car.year} ${car.make} ${car.model}`,
      startDate: booking.startDate.toLocaleDateString(),
      endDate: booking.endDate.toLocaleDateString(),
      totalPrice: `$${booking.totalPrice}`,
      pickupLocation: booking.pickupLocation,
      dropoffLocation: booking.dropoffLocation,
    });
    
    return this.sendEmail(user.email, subject, html);
  }

  async sendBookingReminder(booking, user, car) {
    const subject = 'Upcoming Car Rental Reminder';
    const html = await this.loadTemplate('booking-reminder', {
      name: user.name,
      carName: `${car.year} ${car.make} ${car.model}`,
      startDate: booking.startDate.toLocaleDateString(),
      pickupLocation: booking.pickupLocation,
    });
    
    return this.sendEmail(user.email, subject, html);
  }

  async sendPaymentConfirmation(payment, user, booking) {
    const subject = 'Payment Confirmed - CarRental';
    const html = await this.loadTemplate('payment-confirmation', {
      name: user.name,
      amount: payment.formattedAmount,
      bookingId: booking._id,
      paymentMethod: payment.paymentMethod,
    });
    
    return this.sendEmail(user.email, subject, html);
  }

  async sendPasswordReset(user, resetToken) {
    const subject = 'Password Reset Request - CarRental';
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
    
    const html = await this.loadTemplate('password-reset', {
      name: user.name,
      resetUrl,
    });
    
    return this.sendEmail(user.email, subject, html);
  }

  async sendReviewRequest(booking, user, car) {
    const subject = 'How was your rental experience?';
    const reviewUrl = `${process.env.FRONTEND_URL}/review/${booking._id}`;
    
    const html = await this.loadTemplate('review-request', {
      name: user.name,
      carName: `${car.year} ${car.make} ${car.model}`,
      reviewUrl,
    });
    
    return this.sendEmail(user.email, subject, html);
  }

  async loadTemplate(templateName, data) {
    try {
      const templatePath = path.join(__dirname, '../templates/emails', `${templateName}.html`);
      let template = await fs.readFile(templatePath, 'utf8');
      
      // Replace placeholders with data
      Object.keys(data).forEach(key => {
        const placeholder = `{{${key}}}`;
        template = template.replace(new RegExp(placeholder, 'g'), data[key]);
      });
      
      return template;
    } catch (error) {
      console.error(`Template loading failed for ${templateName}:`, error);
      // Fallback to simple HTML
      return this.createSimpleTemplate(data);
    }
  }

  createSimpleTemplate(data) {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>CarRental</title>
        </head>
        <body>
          <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
            <h1 style="color: #2563eb;">CarRental</h1>
            <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px;">
              ${Object.keys(data).map(key => `<p><strong>${key}:</strong> ${data[key]}</p>`).join('')}
            </div>
            <p style="color: #64748b; font-size: 14px; margin-top: 20px;">
              Thank you for choosing CarRental!
            </p>
          </div>
        </body>
      </html>
    `;
  }

  stripHtml(html) {
    return html.replace(/<[^>]*>/g, '');
  }
}

module.exports = new EmailService();
