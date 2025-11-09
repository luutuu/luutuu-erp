// Project Entry File: Lotso
import { HttpAdapterHost, NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { GlobalCatchEverythingFilter } from './filters/global.catch.filter';
import { ValidationPipe } from '@nestjs/common';
import { config } from 'dotenv';
import * as path from 'path';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { NestExpressApplication } from '@nestjs/platform-express';

config({ path: path.resolve(__dirname, '../.env') });

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const port = process.env.PORT ?? 3000;
  const httpAdapter = app.get(HttpAdapterHost);
  const logger = app.get(WINSTON_MODULE_NEST_PROVIDER);
  app.useGlobalFilters(new GlobalCatchEverythingFilter(httpAdapter, logger));
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true, // 启用自动类型转换
      transformOptions: {
        enableImplicitConversion: true, // 启用隐式类型转换
      },
    })
  );
  app.set('trust proxy', 'loopback');
  await app.listen(port);
  logger.log(`Lotso is running in port: ${port};`);
}
bootstrap();
