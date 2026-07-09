const { DataTypes, Model } = require('sequelize');
const sequelize = require('../config/database');

class Comment extends Model {}

//Modelo de los comentarios del blog

Comment.init(
  {
    //Id del comentario
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    //Contenido del comentario
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [1, 2000],
      },
    },

    //Usuario que lo publica
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'user_id',
    },
  },
  {
    sequelize,

    //Configuraciín del modelo
    modelName: 'Comment',
    tableName: 'comments',
  }
);

module.exports = Comment;
