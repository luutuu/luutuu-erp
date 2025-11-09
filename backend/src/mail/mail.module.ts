import { MailService } from './mail.service';
import { MailController } from './mail.controller';
import { MailerModule } from '@nestjs-modules/mailer';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports: [
    MailerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        return {
          transport: {
            host: configService.get('NEST_EMAIL_HOST'),
            port: configService.get('NEST_EMAIL_PORT'),
            secure: true,
            auth: {
              user: configService.get('NEST_EMAIL_USER'),
              pass: configService.get('NEST_EMAIL_PASSWORD'),
            },
          },
          defaults: {
            from: configService.get('NEST_EMAIL_FROM'),
          },
        };
      },
    }),
  ],
  providers: [MailService],
  exports: [MailService],
  controllers: [MailController],
})
export class MailModule {}
