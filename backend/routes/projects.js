// const express = require('express');
// const router = express.Router();
// const taskController = require('../controllers/taskController.js');
// const auth = require('../middleware/auth.js');
// const roleCheck = require('../middleware/roleCheck.js');

// router.post('/', auth, roleCheck('admin', 'team_lead'), taskController.createTask);
// router.get('/', auth, taskController.getTasks);
// router.put('/:id', auth, taskController.updateTaskStatus);
// router.delete('/:id', auth, roleCheck('admin', 'team_lead'), taskController.deleteTask);

// module.exports = router;
/*
const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

router.post('/', auth, roleCheck('admin'), projectController.createProject);
router.get('/', auth, projectController.getAllProjects);
router.get('/:id', auth, projectController.getProjectById);
router.put('/:id', auth, roleCheck('admin'), projectController.updateProject);
router.delete('/:id', auth, roleCheck('admin'), projectController.deleteProject);

module.exports = router;
*/

const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

router.post('/', auth, roleCheck('admin'), projectController.createProject);
router.get('/', auth, projectController.getAllProjects);
router.get('/:id', auth, projectController.getProjectById);
router.put('/:id', auth, roleCheck('admin'), projectController.updateProject);
router.delete('/:id', auth, roleCheck('admin'), projectController.deleteProject);

module.exports = router;