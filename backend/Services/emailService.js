
import nodemailer from "nodemailer";

// Create email transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: Number(process.env.SMTP_PORT) === 465,

  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

// ================= SEND EMAIL =================
export const sendEmail = async ({
  to,
  subject,
  html,
  text
}) => {
  try {
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      throw new Error("Email SMTP credentials are missing");
    }

    const info = await transporter.sendMail({
      from: `"CareerAI" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html,
      text
    });

    console.log("Email sent successfully:", info.messageId);

    return info;

  } catch (error) {
    console.error("Email Error:", error.message);
    throw error;
  }
};

// ================= WELCOME EMAIL =================
export const sendWelcomeEmail = async (user) => {
  return sendEmail({
    to: user.email,
    subject: "Welcome to CareerAI!",
    html: `
      <h2>Welcome to CareerAI, ${user.name}!</h2>
      <p>Your account has been created successfully.</p>
      <p>Explore job opportunities, analyze your resume,
      and prepare for interviews.</p>
      <h3>Best Regards,</h3>
      <p>CareerAI Team</p>
    `
  });
};

// ================= PASSWORD RESET EMAIL =================
export const sendPasswordResetEmail = async (email, resetUrl) => {
  return sendEmail({
    to: email,
    subject: "CareerAI Password Reset",
    html: `
      <h2>Password Reset Request</h2>
      <p>You requested to reset your password.</p>
      <p>Click below to reset your password:</p>
      <a href="${resetUrl}">Reset Password</a>
      <p>If you did not request this, ignore this email.</p>
    `
  });
};

// ================= APPLICATION UPDATE EMAIL =================
export const sendApplicationUpdateEmail = async (
  user,
  jobTitle,
  status
) => {
  return sendEmail({
    to: user.email,
    subject: "CareerAI - Application Status Update",
    html: `
      <h2>Hello ${user.name},</h2>
      <p>Your application status has been updated.</p>
      <p><strong>Job:</strong> ${jobTitle}</p>
      <p><strong>Status:</strong> ${status}</p>
      <p>Login to CareerAI to see more details.</p>
      <p>CareerAI Team</p>
    `
  });
};
