import { Test, TestingModule } from '@nestjs/testing';
import { PaymodeService } from './paymode.service';

describe('PaymodeService', () => {
  let service: PaymodeService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PaymodeService],
    }).compile();

    service = module.get<PaymodeService>(PaymodeService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
