const express = require('express');
const router = express.Router();
const timesheetController = require('../controllers/timesheetController.js');
const auth = require('../middleware/auth.js');
const roleCheck = require('../middleware/roleCheck.js'); router.post('/', auth, timesheetController.submitTimesheet);
router.get('/my-timesheets', auth, timesheetController.getTimesheets);
router.get('/all', auth, roleCheck('admin', 'team_lead'), timesheetController.getAllTimesheets);
router.put('/:id/approve', auth, roleCheck('admin', 'team_lead'), timesheetController.approveTimesheet);
router.put('/:id/reject', auth, roleCheck('admin', 'team_lead'), timesheetController.rejectTimesheet); module.exports = router;