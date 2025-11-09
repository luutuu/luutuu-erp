import { Controller, Get, HttpStatus, Inject, Query, Req } from '@nestjs/common';
import { OssService } from './oss.service';
import { AuthMiddlewareRequest } from 'src/auth/auth.interface';
import { GenerateSignatureUrlParamsDto, GenerateSignatureUrlResponse, STSTokenObjectTypedef } from './oss.interface';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';

@Controller('oss')
export class OssController {
  constructor(
    @Inject(WINSTON_MODULE_PROVIDER)
    private readonly logger: Logger,
    private readonly ossService: OssService
  ) {}

  @Get('getSTSToken')
  async getSTSToken(@Req() req: AuthMiddlewareRequest): Promise<ResponseConvention<STSTokenObjectTypedef>> {
    const result = await this.ossService.getSTSToken();
    this.logger.info(`User ${req._user._id} getSTSToken: ${result.AccessKeyId} successfully.`);
    return {
      code: HttpStatus.OK,
      success: true,
      message: 'success',
      data: result,
    };
  }

  @Get('generateSignatureUrl')
  async generateSignatureUrl(
    @Req() req: AuthMiddlewareRequest,
    @Query() params: GenerateSignatureUrlParamsDto
  ): Promise<ResponseConvention<GenerateSignatureUrlResponse>> {
    return {
      code: HttpStatus.OK,
      success: true,
      message: 'success',
      data: await this.ossService.generateSignatureUrl(
        params.fileName,
        {
          Authorization: req.headers.authorization,
          'Content-Type': 'application/octet-stream',
        },
        req._user
      ),
    };
  }
}
