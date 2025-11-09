import { Test, TestingModule } from '@nestjs/testing';
import { PaymodeController } from './paymode.controller';

describe('PaymodeController', () => {
  let controller: PaymodeController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PaymodeController],
    }).compile();

    controller = module.get<PaymodeController>(PaymodeController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
