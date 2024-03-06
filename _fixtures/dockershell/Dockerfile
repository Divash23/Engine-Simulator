FROM node:20 AS BUILDER


WORKDIR /app
RUN apt-get update && \
    apt-get install -y  libzmq3-dev \
                        build-essential \
                        cmake \
                        libsodium-dev \
    && rm -rf /var/lib/apt/lists/* \
    && npm install zeromq@6.0.0-beta.16 --zmq-shared && npm i -g @nestjs/cli 

COPY ["package.json", "package-lock.json*", "./"]
RUN npm install --production && npm i --save-dev @types/node
COPY . .

CMD [ "npm", "run", "dev" ]