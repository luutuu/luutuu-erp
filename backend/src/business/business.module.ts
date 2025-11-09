import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { AuthMiddleware } from 'src/auth/auth.middleware';
import { ProjectMiddleware } from 'src/setting/project/project.middleware';
import { AuthService } from 'src/auth/auth.service';
import { ProductModule } from './product/product.module';
import { RouterModule } from '@nestjs/core';
import { BUSINESS_ROUTER_PREFIX } from './business.interface';
import { CustomerModule } from './customer/customer.module';
import { CategoryModule } from './category/category.module';
import { OrderModule } from './order/order.module';
import { PaymentController } from './payment/payment.controller';
import { PaymentModule } from './payment/payment.module';

@Module({
  imports: [
    ProductModule,
    CustomerModule,
    CategoryModule,
    OrderModule,
    PaymentModule,
    RouterModule.register([
      {
        path: BUSINESS_ROUTER_PREFIX,
        module: ProductModule,
      },
      {
        path: BUSINESS_ROUTER_PREFIX,
        module: CustomerModule,
      },
      {
        path: BUSINESS_ROUTER_PREFIX,
        module: CategoryModule,
      },
      {
        path: BUSINESS_ROUTER_PREFIX,
        module: OrderModule,
      },
      {
        path: BUSINESS_ROUTER_PREFIX,
        module: PaymentModule,
      },
    ]),
  ],
  providers: [AuthService],
})
export class BusinessModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(AuthMiddleware, ProjectMiddleware)
      .forRoutes({ path: '/business/*splat', method: RequestMethod.ALL });
  }
}
