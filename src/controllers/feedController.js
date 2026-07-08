const { Comment, User } = require('../models');

async function listComments(req, res) {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const pageSize = Math.min(parseInt(req.query.pageSize, 10) || 20, 100);

    const { rows, count } = await Comment.findAndCountAll({
      include: [{ model: User, as: 'author', attributes: ['id', 'username', 'fullName', 'profilePhoto'] }],
      order: [['createdAt', 'DESC']],
      limit: pageSize,
      offset: (page - 1) * pageSize,
    });

    return res.status(200).json({
      message: 'Comentarios obtenidos correctamente',
      pagination: { page, pageSize, total: count },
      comments: rows.map((c) => ({
        id: c.id,
        content: c.content,
        createdAt: c.createdAt,
        author: c.author,
      })),
    });
  } catch (err) {
    console.error('listComments error:', err.message);
    return res.status(500).json({ error: 'internal_error', message: 'Error interno del servidor' });
  }
}

async function createComment(req, res) {
  try {
    const { content } = req.validatedBody;

    const comment = await Comment.create({
      content,
      userId: req.user.sub,
    });

    const author = await User.findByPk(req.user.sub, {
      attributes: ['id', 'username', 'fullName', 'profilePhoto'],
    });

    return res.status(200).json({
      message: 'Comentario creado correctamente',
      comment: {
        id: comment.id,
        content: comment.content,
        createdAt: comment.createdAt,
        author,
      },
    });
  } catch (err) {
    console.error('createComment error:', err.message);
    return res.status(500).json({ error: 'internal_error', message: 'Error interno del servidor' });
  }
}

module.exports = { listComments, createComment };
