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

  async sendNewPasswordEmail(
    to: string,
    fullName: string,
    newPassword: string,
  ) {
    try {
      const from = process.env.SMTP_FROM ?? 'no-reply@example.com';

      await this.transporter.sendMail({
        from,
        to,
        subject: 'Your New Temporary Password',
        text: `Hi ${fullName},

            Your password has been reset.

            New temporary password: ${newPassword}

            Please change it immediately after logging in.

            Thanks`,
        html: `
        <p>Hi ${fullName},</p>
        <p>Your password has been reset.</p>
        <p><b>New temporary password:</b> ${newPassword}</p>
        <p>Please change it immediately after logging in.</p>
        <p>Thanks</p>
      `,
      });
    } catch (err: any) {
      this.logger.error(
        `Failed to send new password email to ${to}: ${err?.message ?? err}`,
        err?.stack,
      );
      throw new InternalServerErrorException(
        'Failed to send new password email',
      );
    }
  }
}
