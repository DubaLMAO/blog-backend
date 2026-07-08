const express = require('express');
const { me, changePassword } = require('../controllers/userController');
const validate = require('../middlewares/validate');
const { changePasswordSchema } = require('../validators/schemas');
const { requireAuthStrict400, requireAuthForbidden403 } = require('../middlewares/auth');

const router = express.Router();

router.get('/me', requireAuthStrict400, me);
router.post('/change-password', requireAuthForbidden403, validate(changePasswordSchema), changePassword);

module.exports = router;
