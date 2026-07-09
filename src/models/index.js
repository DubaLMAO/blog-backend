//Importación de la conexión de la bd
const sequelize = require('../config/database'); 

//Importación de los dos modelos
const User = require('./User');
const Comment = require('./Comment');

//Relación
User.hasMany(Comment, { foreignKey: 'userId', as: 'comments' });
Comment.belongsTo(User, { foreignKey: 'userId', as: 'author' });

module.exports = { sequelize, User, Comment };
