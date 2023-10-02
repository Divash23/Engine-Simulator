import { Module } from '@nestjs/common';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { InferenceController } from './inference/inference.controller';
import configuration from './config/configuration';
@Module({
  imports: [ConfigModule.forRoot({ load: [configuration], isGlobal: true })],
  providers: [AppService],
  controllers: [InferenceController],
})
export class AppModule {}
