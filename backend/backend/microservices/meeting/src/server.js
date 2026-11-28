const app = require('./app');
const { Eureka } = require('eureka-js-client');

const PORT = process.env.PORT || 8083;
const EUREKA_HOST = process.env.EUREKA_HOST || 'localhost';
const EUREKA_PORT = process.env.EUREKA_PORT || 8761;

const eurekaClient = new Eureka({
  instance: {
    app: 'MEETING',
    instanceId: `meeting:${PORT}`,
    hostName: 'localhost',
    ipAddr: '127.0.0.1',
    port: { $: Number(PORT), '@enabled': true },
    vipAddress: 'meeting',
    homePageUrl: `http://localhost:${PORT}/`,
    statusPageUrl: `http://localhost:${PORT}/info`,
    healthCheckUrl: `http://localhost:${PORT}/health`,
    dataCenterInfo: {
      '@class': 'com.netflix.appinfo.InstanceInfo$DefaultDataCenterInfo',
      name: 'MyOwn'
    }
  },
  eureka: {
    host: EUREKA_HOST,
    port: Number(EUREKA_PORT),
    servicePath: '/eureka/apps/'
  }
});

const server = app.listen(PORT, () => {
  console.log(`meeting microservice running on http://localhost:${PORT}`);
  console.log(`Swagger UI: http://localhost:${PORT}/swagger-ui`);

  eurekaClient.start((err) => {
    if (err) {
      console.error('Eureka registration failed:', err.message || err);
    } else {
      console.log('Meeting registered in Eureka');
    }
  });
});

// Désenregistrement propre à l'arrêt (Ctrl+C)
const shutdown = () => {
  eurekaClient.stop(() => {
    server.close(() => process.exit(0));
  });
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);