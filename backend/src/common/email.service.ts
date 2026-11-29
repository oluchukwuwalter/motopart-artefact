import { Injectable } from '@nestjs/common';
import { Resend } from 'resend';

@Injectable()
export class EmailService {
  private resend: Resend;

  constructor() {
    this.resend = new Resend(process.env.RESEND_API_KEY || null);
  }

  // ==========================================
  // ADMIN ONBOARDING EMAIL
  // ==========================================
  async sendAdminOnboadingEmail(
  email: string,
  roleName: string,
  password: string,
): Promise<void> {
  try {
    const { data, error } = await this.resend.emails.send({
      from: `Motorpart Security <${process.env.EMAIL_FROM || 'noreply@motopartng.com'}>`,
      to: [email],
      subject: `Password Reset - ${roleName}`,
      html: `
        <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 24px; background-color: #ffffff;">
          <h2 style="color: #0f172a; font-size: 20px;">Password Reset</h2>

          <p style="color: #334155;">Hello,</p>

          <p style="color: #334155;">
            You requested for a password reset. A temporary password has been generated for your
            <strong>${roleName}</strong> account.
          </p>

          <div style="background-color: #f8fafc; padding: 16px; border-radius: 8px; border: 1px solid #e2e8f0; margin: 20px 0;">
            <p style="margin: 0; font-size: 14px;">
              <strong>Email:</strong> ${email}
            </p>

            <p style="margin: 4px 0 0 0; font-size: 14px;">
              <strong>Temporary Password:</strong>
              <code>${password}</code>
            </p>
          </div>

          <p style="color: #e11d48; font-weight: bold; font-size: 14px;">
            ⚠️ ACTION REQUIRED: For security reasons, you must change this temporary password immediately after signing in.
          </p>

          <a
            href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/signin"
            style="background-color: #000000; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: bold;"
          >
            Sign In
          </a>
        </div>
      `,
    });

    if (error) {
      console.error(
        `Resend failed password reset email to ${email}:`,
        error,
      );
    } else {
      console.log(
        `Password reset email dispatched successfully. ID: ${data?.id}`,
      );
    }
  } catch (err) {
    console.error(
      `System error processing password reset email:`,
      err,
    );
  }
}

  // ==========================================
  // 1. SIGNUP EMAIL VERIFICATION OTP
  // ==========================================
  async sendVerificationEmail(email: string, otpCode: string, firstName: string): Promise<void> {
    try {
      const { data, error } = await this.resend.emails.send({
        from: `Motorpart Support <${process.env.EMAIL_FROM || 'noreply@motopartng.com'}>`,
        to: [email],
        subject: `Your Motorpart Verification Code`,
        html: `
          <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 24px; background-color: #ffffff;">
            <h2 style="color: #0f172a; font-size: 22px; font-weight: 700; margin-bottom: 4px; tracking-tight: -0.025em;">Confirm Your Email</h2>
            <p style="color: #64748b; font-size: 14px; margin-top: 0;">Welcome to the network platform, ${firstName}.</p>
            <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
            <p style="color: #334155; font-size: 14px; line-height: 1.5;">Your 6-digit verification code is below. Enter this code on your application screen to securely activate your account:</p>
            
            <div style="background-color: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 16px; padding: 20px; text-align: center; margin: 24px 0;">
              <span style="font-size: 36px; font-weight: 800; letter-spacing: 8px; color: #000000; font-family: monospace;">${otpCode}</span>
            </div>
            
            <p style="color: #94a3b8; font-size: 12px; line-height: 1.5; margin-bottom: 0;">This security code is strictly valid for <strong>15 minutes</strong>. If you did not make this registration request, you can safely ignore this automated message.</p>
          </div>
        `,
      });

      if (error) console.error(`🚨 Resend failed verification email to ${email}:`, error);
    } catch (err) {
      console.error(`🚨 System error processing verification email:`, err);
    }
  }

  // ==========================================
  // 2. FORGOT / RESET PASSWORD OTP (Magic Link)
  // ==========================================
  async sendPasswordResetEmail(email: string, token: string, firstName: string): Promise<void> {
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${token}`;

    try {
      const { data, error } = await this.resend.emails.send({
        from: `Motorpart Security <${process.env.EMAIL_FROM || 'noreply@motopartng.com'}>`,
        to: [email],
        subject: 'Reset your Motorpart Password',
        html: `
          <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 24px; background-color: #ffffff;">
            <h2 style="color: #0f172a; font-size: 22px; font-weight: 700; margin-bottom: 4px; tracking-tight: -0.025em;">Password Reset Request</h2>
            <p style="color: #64748b; font-size: 14px; margin-top: 0;">Hello ${firstName},</p>
            <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
            <p style="color: #334155; font-size: 14px; line-height: 1.5;">We received a request to change the security credentials for your account. Click the magic link below to securely set a new password:</p>
            
            <div style="text-align: center; margin: 32px 0;">
              <a href="${resetUrl}" style="background-color: #000000; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 12px; font-weight: bold; display: inline-block;">Set New Password</a>
            </div>
            
            <p style="color: rgb(148, 163, 184); font-size: 12px; line-height: 1.5; margin-bottom: 0;">This secure link is strictly valid for <strong>15 minutes</strong>. If you did not trigger a password reset, change your password immediately or contact our platform architecture safety infrastructure.</p>
          </div>
        `,
      });

      if (error) console.error(`🚨 Resend failed password reset email to ${email}:`, error);
    } catch (err) {
      console.error(`🚨 System error processing password reset email:`, err);
    }
  }

    // ==========================================
  // 3. EMAIL CHANGE VERIFICATION OTP
  // ==========================================
  async sendEmailChangeVerificationEmail(
    email: string,
    otp: string,
    firstName: string,
  ): Promise<void> {
    try {
      const { data, error } =
        await this.resend.emails.send({
          from: `Motorpart Security <${process.env.EMAIL_FROM || 'noreply@motopartng.com'}>`,
          to: [email],
          subject: `Your Motorpart email change verification code`,
          html: `
            <div
              style="
                font-family: sans-serif;
                max-width: 500px;
                margin: 0 auto;
                padding: 24px;
                border: 1px solid #e2e8f0;
                border-radius: 24px;
                background-color: #ffffff;
              "
            >

              <h2
                style="
                  color: #0f172a;
                  font-size: 22px;
                  font-weight: 700;
                  margin-bottom: 4px;
                "
              >
                Verify Your New Email
              </h2>

              <p
                style="
                  color: #64748b;
                  font-size: 14px;
                  margin-top: 0;
                "
              >
                Hello ${firstName},
              </p>

              <hr
                style="
                  border: 0;
                  border-top: 1px solid #e2e8f0;
                  margin: 20px 0;
                "
              />

              <p
                style="
                  color: #334155;
                  font-size: 14px;
                  line-height: 1.5;
                "
              >
                We received a request to change the email
                address associated with your Motorpart account.
              </p>

              <p
                style="
                  color: #334155;
                  font-size: 14px;
                  line-height: 1.5;
                "
              >
                Use the verification code below to confirm
                your new email address:
              </p>

              <div
                style="
                  background-color: #f8fafc;
                  border: 1px dashed #cbd5e1;
                  border-radius: 16px;
                  padding: 20px;
                  text-align: center;
                  margin: 24px 0;
                "
              >
                <span
                  style="
                    font-size: 36px;
                    font-weight: 800;
                    letter-spacing: 8px;
                    color: #000000;
                    font-family: monospace;
                  "
                >
                  ${otp}
                </span>
              </div>

              <p
                style="
                  color: #94a3b8;
                  font-size: 12px;
                  line-height: 1.5;
                  margin-bottom: 0;
                "
              >
                This security code is strictly valid for
                <strong>10 minutes</strong>.
              </p>

              <p
                style="
                  color: #94a3b8;
                  font-size: 12px;
                  line-height: 1.5;
                  margin-top: 8px;
                "
              >
                If you did not request this email address
                change, you can safely ignore this message.
              </p>

            </div>
          `,
        });

      if (error) {
        console.error(
          `🚨 Resend failed email-change verification to ${email}:`,
          error,
        );
      } else {
        console.log(
          `✅ Email-change verification dispatched successfully. ID: ${data?.id}`,
        );
      }
    } catch (err) {
      console.error(
        `🚨 System error processing email-change verification email:`,
        err,
      );
    }
  }
}