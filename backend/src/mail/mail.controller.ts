import { Body, Controller, HttpStatus, Inject, Post } from '@nestjs/common';
import { ERPFeedbackParamsDto } from './mail.interface';
import { MailService } from './mail.service';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';

@Controller('mail')
export class MailController {
  constructor(
    @Inject(WINSTON_MODULE_PROVIDER)
    private readonly logger: Logger,
    private readonly mailService: MailService
  ) {}

  @Post('erpFeedback')
  async erpFeedback(@Body() params: ERPFeedbackParamsDto) {
    this.logger.info(`Send ERP feedback email: ${params.contact}, ${params.description}`);
    await this.mailService.sendSimpleEmail(
      'lutultd@163.com',
      'ERP 反馈',
      `
      ${params.contact}

      //////////////////

      ${params.description}
      `
    );
    return {
      code: HttpStatus.OK,
      message: HttpStatus[HttpStatus.OK],
      success: true,
    };
  }
}
