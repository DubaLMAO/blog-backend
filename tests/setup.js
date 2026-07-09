// Configuración del entorno de pruebas
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_secret_key_for_jest';
process.env.JWT_EXPIRES_IN = '1h';

//Importa la instancia de Sequelize
const { sequelize } = require('../src/models');

//Se ejecuta una sola vez antes de comenzar todas las pruebas
beforeAll(async () => {
  await sequelize.sync({ force: true });
});

//Se ejecuta una única vez cuando todas las pruebas han terminado
afterAll(async () => {
  await sequelize.close();
});
