const { DataTypes, Model } = require('sequelize');
const sequelize = require('../config/database');

class User extends Model {
  toSafeJSON() {
    const { id, fullName, email, username, profilePhoto, createdAt } = this;
    return { id, fullName, email, username, profilePhoto, createdAt };
  }
}

User.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    fullName: {
      type: DataTypes.STRING(120),
      allowNull: false,
      validate: {
        // Solo letras (incl. acentos/ñ) y espacios; nada de números o símbolos.
        is: /^[A-Za-zÀ-ÖØ-öø-ÿ\s]+$/,
        notEmpty: true,
      },
    },
    email: {
      type: DataTypes.STRING(180),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
        notEmpty: true,
      },
    },
    username: {
      type: DataTypes.STRING(40),
      allowNull: false,
      unique: true,
      validate: {
        is: /^[a-zA-Z0-9_.]+$/,
        len: [3, 40],
      },
    },
    passwordHash: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'password_hash',
    },
    profilePhoto: {
      type: DataTypes.STRING,
      allowNull: true,
      field: 'profile_photo',
    },
  },
  {
    sequelize,
    modelName: 'User',
    tableName: 'users',
  }
);

module.exports = User;
