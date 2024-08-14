import { readFileSync } from 'fs';
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reply } from 'zeromq';
@Injectable()
export class AppService implements OnModuleInit {
  private readonly logger = new Logger(AppService.name);
  private socket: Reply;
  private host: string;
  private response: Array<object>;
  private counter = 0;

  constructor(private config: ConfigService) {
    this.socket = new Reply();
    this.host = config.get('IPCConnection');

    try {
      const rawResult = readFileSync('response.json', 'utf-8');
      const jsonResponse = JSON.parse(rawResult);
      // If jsonResponse is a dict, it should be wrapepd in an array
      if (typeof jsonResponse === 'object' && !Array.isArray(jsonResponse)) {
        this.response = [jsonResponse];
      } else this.response = jsonResponse;
      this.logger.log(`Response file read successfully: ${this.response}`);
    } catch (error) {
      this.logger.log(
        `Failed to read the response file. Error: ${error.message}`,
      );
      this.response = [{ error: 'File could not be read.' }];
    }
  }

  async onModuleInit(): Promise<void> {
    await this.socket.bind(this.host);
    this.logger.log(`Server is listening on ${this.host}`);
    for await (const [msg] of this.socket) {
      console.log(`Received: ${msg.length}`);

      await this.socket.send(JSON.stringify(this.response[this.counter]));
      this.counter = (this.counter + 1) % this.response.length;
    }
  }

  public getResponse(): string {
    return JSON.stringify(this.response);
  }
}
