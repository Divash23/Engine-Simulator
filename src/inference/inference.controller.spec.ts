import { Test, TestingModule } from '@nestjs/testing';
import { InferenceController } from './inference.controller';
import { AppService } from '../app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import configuration from '../config/configuration';

describe('InferenceController', () => {
  let controller: InferenceController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ load: [configuration], isGlobal: true }),
      ],
      controllers: [InferenceController],
      providers: [AppService, ConfigService],
    }).compile();

    controller = module.get<InferenceController>(InferenceController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
