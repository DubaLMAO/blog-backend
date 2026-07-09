//importación de dependencias
const app = require('./app');
const { sequelize } = require('./models');

//Definición del puerot
const PORT = process.env.PORT || 4000;

//Ininicialización de la app
async function start() {
  try {
    await sequelize.authenticate();
    console.log('Conexión a la base de datos establecida....');

    await sequelize.sync();
    console.log('Modelos sincronizados.....');

    app.listen(PORT, () => {
      console.log(`Servidor escuchando en http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('No se pudo iniciar el servidor:', err.message);
    process.exit(1);
  }
}

start();
