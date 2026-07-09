const { Sequelize } = require('sequelize');
require('dotenv').config();

let sequelize; //Declaración de la conexión


//Configuración de la conexión a la base de datos según el entorno
if (process.env.NODE_ENV === 'test') {
  sequelize = new Sequelize('sqlite::memory:', {
    logging: false,
    define: { underscored: true, timestamps: true },
  });

//Si no está en modo de pruebas 
} else {
  sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      dialect: 'postgres',
      logging: false,
      define: {
        underscored: true,
        timestamps: true,
      },
    }
  );
}

module.exports = sequelize;
