import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get('/manifest.json')
  getHealth(): { status: string; message: string } {
    return {
      status: 'ok',
      message: 'Engine simulator is running',
    };
  }
}
