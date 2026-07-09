const { z } = require('zod');

//Mensajes de login
const loginSchema = z.object({
  username: z.string().min(1, 'username es requerido'),
  password: z.string().min(1, 'password es requerido'),
});

//Mensajes del registro
const registerSchema = z.object({
  fullName: z
    .string()
    .min(2)
    .max(120)
    .regex(/^[A-Za-zÀ-ÖØ-öø-ÿ\s]+$/, 'El nombre solo puede contener letras y espacios'),
  email: z.string().email('Correo inválido'),
  username: z
    .string()
    .min(3)
    .max(40)
    .regex(/^[a-zA-Z0-9_.]+$/, 'Usuario solo puede contener letras, números, "_" y "."'),
  password: z
    .string()
    .min(8, 'La contraseña debe tener al menos 8 caracteres')
    .regex(/[A-Z]/, 'Debe incluir al menos una mayúscula')
    .regex(/[0-9]/, 'Debe incluir al menos un número'),
});

//Mensajes del cambio de contraseña
const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'currentPassword es requerido'),
  newPassword: z
    .string()
    .min(8, 'La nueva contraseña debe tener al menos 8 caracteres')
    .regex(/[A-Z]/, 'Debe incluir al menos una mayúscula')
    .regex(/[0-9]/, 'Debe incluir al menos un número'),
});

//Mensajes de los comentarios
const createCommentSchema = z.object({
  content: z.string().min(1, 'El comentario no puede estar vacío').max(2000),
});

module.exports = {
  loginSchema,
  registerSchema,
  changePasswordSchema,
  createCommentSchema,
};
