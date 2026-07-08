/**
 * Middleware genérico para validar req.body contra un schema de Zod.
 * Responde 400 con estructura libre si la validación falla.
 */
function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        error: 'validation_error',
        message: 'Los datos proporcionados no son válidos',
        details: result.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      });
    }

    req.validatedBody = result.data;
    next();
  };
}

module.exports = validate;
