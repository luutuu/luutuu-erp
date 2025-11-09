import { MailerService } from '@nestjs-modules/mailer';
import { Injectable } from '@nestjs/common';

@Injectable()
export class MailService {
  constructor(private readonly mailerService: MailerService) {}

  async sendSimpleEmail(to: string, subject: string, content: string) {
    const result = await this.mailerService.sendMail({
      to,
      subject,
      text: content,
    });
    console.log(result);
  }
}
