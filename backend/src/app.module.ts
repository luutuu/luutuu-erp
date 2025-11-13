import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ScheduleModule } from '@nestjs/schedule';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CacheModule } from '@nestjs/cache-manager';
import { createKeyv } from '@keyv/redis';
import { LoginModule } from './login/login.module';
import { UserModule } from './user/user.module';
import { TenantModule } from './tenant/tenant.module';
import { SettingModule } from './setting/setting.module';
import { SupplierModule } from './supplier/supplier.module';
import { BusinessModule } from './business/business.module';
import { CaptchaModule } from './captcha/captcha.module';
import { SmsModule } from './sms/sms.module';
import { MailModule } from './mail/mail.module';
import * as path from 'path';
import { WinstonModule } from 'nest-winston';
import { LoggerConfig } from './_utils/logger.config';
import * as winston from 'winston';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { config } from 'dotenv';

config({ path: path.resolve(__dirname, '../.env') });

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // 全局可用
      envFilePath: [
        // 基础配置（所有环境都会加载）
        path.resolve(__dirname, '../.env'),
        // 根据 NODE_ENV 加载对应环境的配置（会覆盖基础配置）
        path.resolve(__dirname, `../.env.${process.env.NODE_ENV || 'development'}`),
      ], // 指定环境变量文件路径
    }),
    WinstonModule.forRootAsync({
      useClass: LoggerConfig, // 使用上面定义的日志配置
      inject: [ConfigService], // 注入配置服务
    }),
    ScheduleModule.forRoot(),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        uri: configService.get('NEST_MONGODB_URL'),
      }),
    }),
    CacheModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      isGlobal: true,
      useFactory: async (configService: ConfigService) => {
        // 1. 手动创建日志配置（复用LoggerConfig的逻辑）
        const loggerConfig = new LoggerConfig(configService); // 直接实例化配置类
        const winstonOptions = loggerConfig.createWinstonModuleOptions();

        // 2. 手动创建Winston日志实例
        const logger = winston.createLogger(winstonOptions);
        // create keyv redis store
        const keyvStore = createKeyv({
          password: configService.get('NEST_REDIS_PASSWORD'),
          socket: {
            host: configService.get('NEST_REDIS_HOST'), // Hostname of the Redis server
            port: configService.get('NEST_REDIS_PORT'), // Port number
          },
        });
        const redisClient = keyvStore.store.client;
        redisClient.connect();
        redisClient.on('connect', () => {
          logger.info('Redis client connected');
        });
        redisClient.on('reconnecting', () => {
          logger.info('Redis client reconnecting');
        });
        redisClient.on('end', () => {
          logger.info('Redis client disconnected');
        });
        redisClient.on('error', () => {
          logger.error('Redis client error');
        });
        process.on('SIGINT', () => redisClient.disconnect());
        process.on('SIGTERM', () => redisClient.disconnect());
        return {
          isGlobal: true,
          stores: keyvStore,
        };
      },
    }),
    ThrottlerModule.forRoot([
      {
        name: 'default',
        ttl: 10000, // 时间窗口（毫秒）：1分钟
        limit: 10, // 时间窗口内最大请求数
      },
    ]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get('NEST_JWT_SECRET'),
      }),
      global: true,
    }),
    UserModule,
    LoginModule,
    TenantModule,
    SettingModule,
    SupplierModule,
    BusinessModule,
    CaptchaModule,
    SmsModule,
    MailModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
