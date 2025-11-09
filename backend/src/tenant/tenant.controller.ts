import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Post,
  Query,
  Request,
} from '@nestjs/common';
import { TenantService } from './tenant.service';
import { ListTenantParamsDto, UpdateTenantParamsDto } from './tenant.interface';
import { AuthMiddlewareRequest } from 'src/auth/auth.interface';
import { TenantSchemaNamespace } from './tenant.schema';

@Controller('tenant')
export class TenantController {
  constructor(private readonly tenantService: TenantService) {}

  @Get('read')
  async read(
    @Query() params: ListTenantParamsDto,
    @Request() req: AuthMiddlewareRequest,
  ): Promise<
    Pagination.PaginationResponseTypedef<TenantSchemaNamespace.Data[]>
  > {
    return {
      code: HttpStatus.OK,
      success: true,
      message: 'success',
      data: await this.tenantService.listTenant(params),
    };
  }
  @Post('update')
  async update(
    @Body() params: UpdateTenantParamsDto,
    @Request() req: AuthMiddlewareRequest,
  ): Promise<
    ResponseConvention<TenantSchemaNamespace.DataObject | undefined>
  > {
    return {
      code: HttpStatus.OK,
      success: true,
      message: 'success',
      data: await this.tenantService.update(params._id, params, req._user),
    };
  }
}
