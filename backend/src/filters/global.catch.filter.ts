import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus, Inject } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import * as dayjs from 'dayjs';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';

@Catch()
export class GlobalCatchEverythingFilter implements ExceptionFilter {
  constructor(
    private readonly httpAdapterHost: HttpAdapterHost,

    @Inject(WINSTON_MODULE_PROVIDER)
    private readonly logger: Logger
  ) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    // In certain situations `httpAdapter` might not be available in the
    // constructor method, thus we should resolve it here.
    const { httpAdapter } = this.httpAdapterHost;

    const ctx = host.switchToHttp();

    const httpStatus = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const message =
      exception instanceof HttpException ? exception.message : HttpStatus[HttpStatus.INTERNAL_SERVER_ERROR];

    const path = httpAdapter.getRequestUrl(ctx.getRequest());

    const exceptionResponse = exception instanceof HttpException ? exception.getResponse() : null;
    const cause = exceptionResponse ? exceptionResponse['message'] : null;
    const code = exceptionResponse ? exceptionResponse['code'] : null;
    const response = ctx.getResponse<Response>();

    if (httpStatus === HttpStatus.TOO_MANY_REQUESTS) {
      this.logger.info(`ThrottlerExceptionFilter request too many requests.`);
      httpAdapter.reply(
        response,
        {
          code: HttpStatus.TOO_MANY_REQUESTS,
          message: '请求过于频繁，请稍后再试',
          success: false,
        },
        HttpStatus.TOO_MANY_REQUESTS
      );
    } else {
      this.logger.error(`Error!: ${path}`, exception);
      const responseBody: ErrorResponseConvention = {
        code: code || httpStatus,
        message: message,
        timestamp: dayjs().format('YYYY-MM-DD HH:mm:ss::SSS'),
        success: false,
        path,
        cause,
      };

      httpAdapter.reply(ctx.getResponse(), responseBody, httpStatus);
    }
  }
}
