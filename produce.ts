import { Request } from 'zeromq';
import { Logger } from '@nestjs/common';
import config from './src/config/configuration'; // Import your configuration

async function produce() {
  const logger = new Logger('Produce');
  const sock = new Request();
  const { IPCConnection } = config();

  try {
    await sock.connect(IPCConnection.replace('*', '127.0.0.1'));
    logger.log(`Connected to ${IPCConnection.replace('*', '127.0.0.1')}`);

    const data = JSON.stringify({ key42: 'value42' });

    await sock.send(data);
    logger.log('Data sent');

    const [response] = await sock.receive();
    logger.log(`Received: ${response.toString()}`);
  } catch (error) {
    logger.error(`An error occurred: ${error.message}`);
  } finally {
    await sock.close();
    logger.log('Socket closed');
  }
}

produce().catch((error) => {
  console.error(error);
});
