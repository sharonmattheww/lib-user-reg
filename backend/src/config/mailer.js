import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: process.env.MAIL_PORT ? Number(process.env.MAIL_PORT) : 465,
  secure: String(process.env.MAIL_SECURE).toLowerCase() != 'false', // true for 465
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS
  }
});

export async function sendRegistrationMail({ to, name }) {
  const subject = 'Registration Successful - Library System';
  const text = `Hi ${name},\n\nYour registration was successful. Welcome to the Library System!`;
  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;line-height:1.6">
      <h2>Welcome, ${name}!</h2>
      <p>Your registration was <strong>successful</strong>.</p>
      <p>Happy reading! 📚</p>
      <hr/>
      <small>This is an automated email from the Library System.</small>
    </div>
  `;

  await transporter.sendMail({
    from: process.env.MAIL_FROM || process.env.MAIL_USER,
    to,
    subject,
    text,
    html
  });
}
