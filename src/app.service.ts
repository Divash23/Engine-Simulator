import { readFileSync } from 'fs';
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reply } from 'zeromq';

@Injectable()
export class AppService implements OnModuleInit {
  private readonly logger = new Logger(AppService.name);
  private socket: Reply;
  private host: string;
  private baseResponse: any;
  private defectClasses: number[];
  private defectProbabilities: number[];

  constructor(private config: ConfigService) {
    this.socket = new Reply();
    this.host = config.get('IPCConnection');
    this.defectClasses = config.get('defectClasses');
    this.defectProbabilities = config.get('defectProbabilities') || [];

    try {
      const rawResult = readFileSync('response.json', 'utf-8');
      this.baseResponse = JSON.parse(rawResult);

      // If baseResponse is a dict, wrap it in an array
      if (
        typeof this.baseResponse === 'object' &&
        !Array.isArray(this.baseResponse)
      ) {
        this.baseResponse = [this.baseResponse];
      }

      this.logger.log('Response file processed successfully');
    } catch (error) {
      this.logger.log(
        `Failed to read the response file. Error: ${error.message}`,
      );
      this.baseResponse = [{ error: 'File could not be read.' }];
    }
  }

  private generateRandomizedResponse(): object {
    this.logger.log('Starting to generate randomized response');
    this.logger.log(
      `Current defect classes configuration: ${
        this.defectClasses.length
          ? this.defectClasses.join(',')
          : 'all classes (undefined)'
      }`,
    );
    this.logger.log(
      `Current probabilities configuration: ${
        this.defectProbabilities.length
          ? this.defectProbabilities.join(',')
          : 'no probabilities defined'
      }`,
    );

    const newResponse = JSON.parse(JSON.stringify(this.baseResponse[0])); // Deep clone
    const labels = {};

    this.logger.log(
      `Processing ${
        Object.keys(this.baseResponse[0].labels).length
      } labels from base response`,
    );

    // Process each label in the base response
    for (const [key, value] of Object.entries(this.baseResponse[0].labels)) {
      const defectClass = Number((value as any).av['1']);
      this.logger.debug(
        `Processing label ${key} with defect class ${defectClass}`,
      );

      // If defectClasses is empty (undefined env), process all classes
      // Otherwise, only process classes in the defectClasses array
      if (
        this.defectClasses.length === 0 ||
        this.defectClasses.includes(defectClass)
      ) {
        // Get probability for this defect class
        let probability = 1; // Default probability is 1

        if (this.defectClasses.length > 0) {
          const classIndex = this.defectClasses.indexOf(defectClass);
          this.logger.debug(
            `Defect class ${defectClass} found at index ${classIndex} in configuration`,
          );
          // If probability is defined for this class, use it
          if (
            classIndex !== -1 &&
            classIndex < this.defectProbabilities.length
          ) {
            probability = this.defectProbabilities[classIndex];
            this.logger.debug(
              `Using configured probability ${probability} for defect class ${defectClass}`,
            );
          } else {
            this.logger.debug(
              `Using default probability 1 for defect class ${defectClass} (no probability configured)`,
            );
          }
        } else {
          this.logger.debug(
            `Using default probability 1 for defect class ${defectClass} (all classes mode)`,
          );
        }

        const random = Math.random();
        const included = random < probability;
        this.logger.debug(
          `Random value ${random.toFixed(
            4,
          )} vs probability ${probability} -> defect ${
            included ? 'included' : 'excluded'
          }`,
        );

        if (included) {
          labels[key] = value;
        }
      } else {
        this.logger.debug(
          `Skipping defect class ${defectClass} (not in configured classes)`,
        );
      }
    }

    const includedLabels = Object.keys(labels);
    this.logger.log(
      `Generated response with ${
        includedLabels.length
      } labels: ${includedLabels.join(', ')}`,
    );

    newResponse.labels = labels;
    return newResponse;
  }

  async onModuleInit(): Promise<void> {
    await this.socket.bind(this.host);
    this.logger.log(`ZeroMQ Server is listening on ${this.host}`);

    // Start ZeroMQ listener in background without blocking app startup
    this.startZeroMQListener();
  }

  private async startZeroMQListener(): Promise<void> {
    try {
      for await (const [msg] of this.socket) {
        console.log(`Received: ${msg.length}`);
        await this.socket.send(
          JSON.stringify(this.generateRandomizedResponse()),
        );
      }
    } catch (error) {
      this.logger.error(`ZeroMQ listener error: ${error.message}`);
    }
  }

  public getResponse(): string {
    return JSON.stringify(this.generateRandomizedResponse());
  }
}
