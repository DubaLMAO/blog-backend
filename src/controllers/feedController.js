const { Comment, User } = require('../models');

//Función para la lista de comentarios 
async function listComments(req, res) {
  try {

    //Parámetros de la paginación
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const pageSize = Math.min(parseInt(req.query.pageSize, 10) || 20, 100);

    //Obtiene los registros solicitados

    //Información de los autores/usuarios
    const { rows, count } = await Comment.findAndCountAll({
      include: [{ model: User, as: 'author', attributes: ['id', 'username', 'fullName', 'profilePhoto'] }],
      order: [['createdAt', 'DESC']],
      limit: pageSize,
      offset: (page - 1) * pageSize,
    });


      //Cuenta no° de comentarios
    return res.status(200).json({
      message: 'Comentarios obtenidos correctamente',
      pagination: { page, pageSize, total: count },
      
      //información de los comentarios
      comments: rows.map((c) => ({
        id: c.id,
        content: c.content,
        createdAt: c.createdAt,
        author: c.author,
      })),
    });

    //Si ocurre alguna excepción
  } catch (err) {
    console.error('listComments error:', err.message);
    return res.status(500).json({ error: 'internal_error', message: 'Error interno del servidor' });
  }
}

//Función para la creación de comerntarios
async function createComment(req, res) {
  try {
    const { content } = req.validatedBody;

    //Crear comentario
    const comment = await Comment.create({
      content,
      userId: req.user.sub,
    });

    //Obtenemos la información del ususario
    const author = await User.findByPk(req.user.sub, {
      attributes: ['id', 'username', 'fullName', 'profilePhoto'],
    });


    //Envia el comentario completo
    return res.status(200).json({
      message: 'Comentario creado correctamente',
      comment: {
        id: comment.id,
        content: comment.content,
        createdAt: comment.createdAt,
        author,
      },
    });
  //Si ocurre alguna excepción
  } catch (err) {
    console.error('createComment error:', err.message);
    return res.status(500).json({ error: 'internal_error', message: 'Error interno del servidor' });
  }
}


//Exportamos funciones del controlador 
module.exports = { listComments, createComment };
