import { HttpException, HttpStatus, Injectable, NestMiddleware } from '@nestjs/common';

@Injectable()
export class ProjectMiddleware implements NestMiddleware {
  use(req: any, res: any, next: () => void) {
    const projectId = req.headers['projectid'];
    if (!projectId) throw new HttpException('未找到项目ID', HttpStatus.BAD_REQUEST);
    req._projectId = projectId;
    next();
  }
}
