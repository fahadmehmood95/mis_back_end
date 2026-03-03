import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter;

  constructor() {
    const host = process.env.SMTP_HOST ?? 'localhost';
    const port = Number(process.env.SMTP_PORT ?? 1025);
    const secure = process.env.SMTP_SECURE === 'true';

    const user = (process.env.SMTP_USER ?? '').trim();
    const pass = (process.env.SMTP_PASS ?? '').trim();

    const transportOptions: nodemailer.TransportOptions = {
      host,
      port,
      secure,
      tls: { rejectUnauthorized: false },
    };

    if (user && pass) {
      (transportOptions as any).auth = { user, pass };
    }

    this.logger.log(
      `SMTP host=${host} port=${port} secure=${secure} auth=${!!(user && pass)}`,
    );

    this.transporter = nodemailer.createTransport(transportOptions);
  }

  async sendVendorWelcomeEmail(
    to: string,
    fullName: string,
    rawPassword: string,
  ) {
    try {
      const from = process.env.SMTP_FROM ?? 'no-reply@example.com';

      await this.transporter.sendMail({
        from,
        to,
        subject: 'Your Vendor Account Credentials',
        text: `Hi ${fullName},

            Your vendor account has been created.

            Login email: ${to}
            Temporary password: ${rawPassword}

            Please change your password after logging in.

            Thanks`,
        html: `
          <p>Hi ${fullName},</p>
          <p>Your vendor account has been created.</p>
          <p><b>Login email:</b> ${to}<br/>
             <b>Temporary password:</b> ${rawPassword}</p>
          <p>Please change your password after logging in.</p>
          <p>Thanks</p>
        `,
      });
    } catch (err: any) {
      this.logger.error(
        `Failed to send email to ${to}: ${err?.message ?? err}`,
        err?.stack,
      );
      throw new InternalServerErrorException('Failed to send vendor email');
    }
  }

  async sendPasswordResetEmail(to: string, link: string) {
    try {
      const from = process.env.SMTP_FROM ?? 'no-reply@example.com';

      await this.transporter.sendMail({
        from,
        to,
        subject: 'Password Reset Email',
        text: `Hi,

          We received a request to reset your password.

          Click the link below to reset your password:
          ${link}

          This link will expire in 5 minutes.

          If you did not request this, please ignore this email.

          Thanks`,
        html: `
        <p>Hi,</p>
        <p>We received a request to reset your password.</p>
        <p>
          Click the link below to reset your password:
        </p>
        <p>
          <a href="${link}" target="_blank">
            Reset Password
          </a>
        </p>
        <p>This link will expire in <b>5 minutes</b>.</p>
        <p>If you did not request this, please ignore this email.</p>
        <p>Thanks</p>
      `,
      });
    } catch (err: any) {
      this.logger.error(
        `Failed to send password reset email to ${to}: ${err?.message ?? err}`,
        err?.stack,
      );

      throw new InternalServerErrorException(
        'Failed to send password reset email',
      );
    }
  }
}
