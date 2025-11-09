import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { WinstonModuleOptions, WinstonModuleOptionsFactory } from 'nest-winston';
import * as winston from 'winston';
import * as path from 'path';
import 'winston-daily-rotate-file'; // 自动按日期切割日志

@Injectable()
export class LoggerConfig implements WinstonModuleOptionsFactory {
  constructor(private configService: ConfigService) {}

  createWinstonModuleOptions(): WinstonModuleOptions {
    // 日志存储目录（项目根目录下的 logs 文件夹）
    const logDir = path.resolve(process.cwd(), './logs');

    // 环境变量（区分开发/生产环境）
    const env = this.configService.get<string>('NODE_ENV', 'development');

    const errorTransport = new winston.transports.DailyRotateFile({
      level: 'error',
      filename: path.join(logDir, 'error-%DATE%.log'), // 文件名格式
      datePattern: 'YYYY-MM-DD', // 日期格式
      maxSize: '20m', // 单个文件最大 20MB
      maxFiles: '60d', // 保留 60 天的日志
      zippedArchive: true, // 压缩历史日志
    });

    // 定义合并日志传输器
    const combinedTransport = new winston.transports.DailyRotateFile({
      filename: path.join(logDir, 'combined-%DATE%.log'),
      datePattern: 'YYYY-MM-DD',
      maxSize: '50m', // 单个文件最大 50MB
      maxFiles: '60d', // 保留 30 天的日志
      zippedArchive: true,
    });

    // 添加错误监听（关键！捕获传输器内部错误）
    errorTransport.on('error', (err) => {
      console.error('Winston error 传输器错误:', err);
    });
    combinedTransport.on('error', (err) => {
      console.error('Winston combined 传输器错误:', err);
    });

    return {
      // 日志级别：开发环境用 debug，生产环境用 info
      level: env === 'development' ? 'debug' : 'info',

      // 日志格式
      format: winston.format.combine(
        winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }), // 时间戳
        winston.format.errors({ stack: true }), // 错误堆栈信息
        winston.format.json() // JSON 格式存储（便于解析）
      ),

      // 日志输出目标（控制台 + 本地文件）
      transports: [
        // 控制台输出（开发环境友好）
        new winston.transports.Console({
          format: winston.format.combine(
            winston.format.colorize(), // 彩色输出
            winston.format.simple() // 简化格式
          ),
        }),

        // 错误日志：仅记录 error 级别，按日期切割
        errorTransport,

        // 所有日志：记录所有级别，按日期切割
        combinedTransport,
      ],
    };
  }
}
