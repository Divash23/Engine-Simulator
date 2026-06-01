/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Body,
  Controller,
  Get,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { Logger } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AppService } from '../app.service';

@Controller('inference')
export class InferenceController {
  private readonly logger = new Logger(AppService.name);

  constructor(private appService: AppService) {}

  @Get('/predict-image')
  @UseInterceptors(FileInterceptor('image'))
  async predictImage(@UploadedFile() file, @Body() body): Promise<any> {
    this.logger.log('Received request');
    const prediction = this.appService.getResponse();

    return prediction;
  }

  @Get('/get-status')
  getStatus(): { status: string; process_id: string } {
    return { status: 'ready', process_id: 'engine-simulator' };
  }
}
