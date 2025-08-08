import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { InferenceController } from './inference/inference.controller';
import configuration from './config/configuration';
@Module({
  imports: [ConfigModule.forRoot({ load: [configuration], isGlobal: true })],
  controllers: [AppController, InferenceController],
  providers: [AppService],
})
export class AppModule {}
