import {
  IsOptional,
  IsString,
  IsNumber,
  IsNotEmpty,
  IsBoolean,
  IsEnum,
  ValidateNested,
  IsArray,
  ValidateIf,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  Validate,
  ValidationArguments,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ProjectSchemaNamespace } from './project.schema';
import { Types as MongooseTypes } from 'mongoose';

export const PROJECT_SCHEMA_COLLECTION_NAME = 'projects';

export enum PermissionType {
  USER = 'user',
  ORG = 'org',
}

export type ProjectPermissionsUserItemTypedef = {
  type: PermissionType.USER;
  userId: MongooseTypes.ObjectId;
};

export type ProjectPermissionsOrgItemTypedef = {
  type: PermissionType.ORG;
  orgId: MongooseTypes.ObjectId;
};

// 数据库存储类型（保留原有定义）
export type ProjectPermissionsItemTypedef =
  | {
      type: PermissionType.USER;
      userId: MongooseTypes.ObjectId;
    }
  | {
      type: PermissionType.ORG;
      orgId: MongooseTypes.ObjectId;
    };

// 接口传输类型（新增独立定义）
export type ProjectInterfacePermissionsItemTypedef =
  | {
      type: PermissionType.USER;
      userId: string;
    }
  | {
      type: PermissionType.ORG;
      orgId: string;
    };

// 最终转换类型（使用新接口类型）
export type ProjectFieldImplementsTypedef = Partial<InterfaceSchemaFieldImplements<ProjectSchemaNamespace.Meta>>;

export class ListProjectParamsDto implements Pagination.SearchParams {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @Transform(({ value }) => +value)
  @IsNumber()
  pageNo?: number;

  @IsOptional()
  @Transform(({ value }) => +value)
  @IsNumber()
  pageSize?: number;
}



// 主验证类
export class ProjectPermissionsItemDto {
  @IsNotEmpty()
  @IsEnum(PermissionType)
  type: PermissionType;

  @ValidateIf((obj) => {
    // 先确保 obj.type 存在且等于 USER
    return obj && 'type' in obj && obj.type === PermissionType.USER;
  })
  @IsString()
  userId: string;

  @ValidateIf((obj) => {
    // 先确保 obj.type 存在且等于 ORG
    return obj && 'type' in obj && obj.type === PermissionType.ORG;
  })
  @IsString()
  orgId: string;
}

export class AddProjectParamsDto implements ProjectFieldImplementsTypedef {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @Transform(({ value }) => +value)
  @IsNumber()
  index: number;

  @IsOptional()
  @IsBoolean()
  enable?: boolean;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProjectPermissionsItemDto)
  permissions?: ProjectInterfacePermissionsItemTypedef[];
}

export class UpdateProjectParamsDto extends AddProjectParamsDto implements ProjectFieldImplementsTypedef {
  @IsNotEmpty()
  @IsString()
  _id: string;
}

// 如果有其他字段，保持原有实现
// Object.assign(UpdateProjectParamsDto, ProjectFieldImplementsTypedef);

export class ProjectDeleteParamsDto {
  @IsNotEmpty()
  @IsString()
  _id: string;
}

export interface ProjectMiddlewareRequest {
  _projectId: string;
}
