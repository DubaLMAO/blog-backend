const bcrypt = require('bcryptjs');
const { User } = require('../models');

const SALT_ROUNDS = 12;

async function me(req, res) {
  try {
    const user = await User.findByPk(req.user.sub);

    if (!user) {
      return res.status(401).json({
        error: 'user_not_found',
        message: 'El usuario asociado al token ya no existe',
      });
    }

    return res.status(200).json({ user: user.toSafeJSON() });
  } catch (err) {
    console.error('me error:', err.message);
    return res.status(500).json({ error: 'internal_error', message: 'Error interno del servidor' });
  }
}

async function changePassword(req, res) {
  try {
    const { currentPassword, newPassword } = req.validatedBody;

    const user = await User.findByPk(req.user.sub);
    if (!user) {
      return res.status(401).json({
        error: 'user_not_found',
        message: 'El usuario asociado al token ya no existe',
      });
    }

    const matches = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!matches) {
      return res.status(401).json({
        error: 'invalid_current_password',
        message: 'La contraseña actual es incorrecta',
      });
    }

    user.passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
    await user.save();

    return res.status(200).json({
      message: 'Contraseña actualizada correctamente',
    });
  } catch (err) {
    console.error('changePassword error:', err.message);
    return res.status(500).json({ error: 'internal_error', message: 'Error interno del servidor' });
  }
}

module.exports = { me, changePassword };
