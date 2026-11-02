const EmployeeModel = require('../models/employee');
const CompanyModel = require('../models/company');
const LeaveModel = require('../models/leave');
const ShiftModel = require('../models/shift');
const ShiftTemplateModel = require('../models/shiftTemplate');
const EmployeeAvailabilityModel = require('../models/employeeAvailability');
const AvailabilityRequestModel = require('../models/availabilityRequest');
const DashboardSettingsModel = require('../models/dashboardSettings');
const { sendError } = require('../utils/httpError');

// internal lookup for checkOwnership
const modelMap = {
  'employee': EmployeeModel,
  'company': CompanyModel,
  'leave': LeaveModel,
  'shift': ShiftModel,
  'shiftTemplate': ShiftTemplateModel,
  'employeeAvailability': EmployeeAvailabilityModel,
  'availabilityRequest': AvailabilityRequestModel,
  'dashboardSettings': DashboardSettingsModel
};

const attachUserId = (req, res, next) => {
  if (!req.user || !req.user.id) {
    return sendError(res, 401, 'User authentication required');
  }

  // never trust a client-supplied userId, always pull it from the auth token
  if (req.body && typeof req.body === 'object') {
    req.body.userId = req.user.id;
  }

  next();
};

const checkOwnership = (modelName, idParam = 'id') => {
  return async (req, res, next) => {
    if (!req.user || !req.user.id) {
      return sendError(res, 401, 'User authentication required');
    }

    const Model = modelMap[modelName];
    if (!Model) {
      return sendError(res, 500, 'Invalid model specified');
    }

    const resourceId = req.params[idParam] || req.params.employeeId || req.params.companyId || req.params.leaveId;

    if (!resourceId) {
      return sendError(res, 400, 'Resource ID is required');
    }

    try {
      const resource = await Model.findOne({
        _id: resourceId,
        userId: req.user.id
      });

      if (!resource) {
        return sendError(res, 403, 'Access forbidden: Resource not found or does not belong to you');
      }

      req.resource = resource;
      next();
    } catch (error) {
      sendError(res, 500, 'Failed to verify ownership');
    }
  };
};

const getUserScopedData = async (Model, userId, additionalFilters = {}) => {
  return await Model.find({ userId, ...additionalFilters });
};

const getUserScopedRecord = async (Model, userId, resourceId) => {
  return await Model.findOne({ _id: resourceId, userId });
};

const createUserScopedRecord = async (Model, userId, data) => {
  return await Model.create({ ...data, userId });
};

const updateUserScopedRecord = async (Model, userId, resourceId, updateData) => {
  return await Model.findOneAndUpdate(
    { _id: resourceId, userId },
    { $set: updateData },
    { new: true, runValidators: true }
  );
};

const deleteUserScopedRecord = async (Model, userId, resourceId) => {
  return await Model.findOneAndDelete({ _id: resourceId, userId });
};

module.exports = {
  attachUserId,
  checkOwnership,
  getUserScopedData,
  getUserScopedRecord,
  createUserScopedRecord,
  updateUserScopedRecord,
  deleteUserScopedRecord,
};
