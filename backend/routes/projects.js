const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController.js');
const auth = require('../middleware/auth.js');
const roleCheck = require('../middleware/roleCheck.js');

router.post('/', auth, roleCheck('admin', 'team_lead'), taskController.createTask);
router.get('/', auth, taskController.getTasks);
router.put('/:id', auth, taskController.updateTaskStatus);
router.delete('/:id', auth, roleCheck('admin', 'team_lead'), taskController.deleteTask);

module.exports = router;