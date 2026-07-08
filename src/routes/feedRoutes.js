const express = require('express');
const { listComments, createComment } = require('../controllers/feedController');
const validate = require('../middlewares/validate');
const { createCommentSchema } = require('../validators/schemas');
const { requireAuthForbidden403 } = require('../middlewares/auth');

const router = express.Router();

router.get('/feed', requireAuthForbidden403, listComments);
router.post('/feed', requireAuthForbidden403, validate(createCommentSchema), createComment);

module.exports = router;
