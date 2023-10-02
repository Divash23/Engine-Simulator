import { readFileSync } from 'fs';
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reply } from 'zeromq';
@Injectable()
export class AppService implements OnModuleInit {
  private readonly logger = new Logger(AppService.name);
  private socket: Reply;
  private host: string;
  private response: string;

  constructor(private config: ConfigService) {
    this.socket = new Reply();
    this.host = config.get('IPCConnection');

    try {
      this.response = readFileSync('response.json', 'utf-8');
      this.logger.log(`Response file read successfully: ${this.response}`);
    } catch (error) {
      this.logger.log(
        `Failed to read the response file. Error: ${error.message}`,
      );
      this.response = JSON.stringify({ error: 'File could not be read.' });
    }
  }

  async onModuleInit(): Promise<void> {
    await this.socket.bind(this.host);
    this.logger.log(`Server is listening on ${this.host}`);
    for await (const [msg] of this.socket) {
      console.log(`Received: ${msg.length}`);

      await this.socket.send(this.response);
    }
  }

  public getResponse(): string {
    return this.response;
  }
}
