const EmployeeModel = require('../models/employee');
const CompanyModel = require('../models/company');
const LeaveModel = require('../models/leave');
const ShiftModel = require('../models/shift');
const ShiftTemplateModel = require('../models/shiftTemplate');
const EmployeeAvailabilityModel = require('../models/employeeAvailability');
const DashboardSettingsModel = require('../models/dashboardSettings');

// Map of model names to their corresponding mongoose models
const modelMap = {
  'employee': EmployeeModel,
  'company': CompanyModel,
  'leave': LeaveModel,
  'shift': ShiftModel,
  'shiftTemplate': ShiftTemplateModel,
  'employeeAvailability': EmployeeAvailabilityModel,
  'dashboardSettings': DashboardSettingsModel
};

/**
 * Middleware to automatically inject userId for CREATE operations
 */
const attachUserId = (req, res, next) => {
  if (!req.user || !req.user.id) {
    return res.status(401).json({ error: 'User authentication required' });
  }

  // Attach userId to request body for CREATE operations
  if (req.method === 'POST') {
    req.body.userId = req.user.id;
  }

  next();
};

/**
 * Middleware to filter data by userId for READ operations
 */
const filterByUser = (modelName) => {
  return async (req, res, next) => {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ error: 'User authentication required' });
    }

    // Add userId filter to query for GET operations
    if (req.method === 'GET') {
      req.userFilter = { userId: req.user.id };
    }

    next();
  };
};

/**
 * Middleware to check ownership for UPDATE/DELETE operations
 */
const checkOwnership = (modelName, idParam = 'id') => {
  return async (req, res, next) => {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ error: 'User authentication required' });
    }

    const Model = modelMap[modelName];
    if (!Model) {
      return res.status(500).json({ error: 'Invalid model specified' });
    }

    // Get the resource ID from params
    const resourceId = req.params[idParam] || req.params.employeeId || req.params.companyId || req.params.leaveId;

    if (!resourceId) {
      return res.status(400).json({ error: 'Resource ID is required' });
    }

    try {
      // Check if the resource exists and belongs to the user
      const resource = await Model.findOne({
        _id: resourceId,
        userId: req.user.id
      });

      if (!resource) {
        return res.status(403).json({
          error: 'Access forbidden: Resource not found or does not belong to you'
        });
      }

      // Attach the resource to the request for potential use in the route handler
      req.resource = resource;
      next();
    } catch (error) {
      console.error('Ownership check error:', error);
      res.status(500).json({ error: 'Failed to verify ownership' });
    }
  };
};

/**
 * Helper function to apply user scoping to Mongoose queries
 */
const applyScopeToQuery = (query, userId) => {
  return query.where({ userId });
};

/**
 * Helper function to get user-scoped data
 */
const getUserScopedData = async (Model, userId, additionalFilters = {}) => {
  const filter = { userId, ...additionalFilters };
  return await Model.find(filter);
};

/**
 * Helper function to get a single user-scoped record
 */
const getUserScopedRecord = async (Model, userId, resourceId) => {
  return await Model.findOne({ _id: resourceId, userId });
};

/**
 * Helper function to create user-scoped record
 */
const createUserScopedRecord = async (Model, userId, data) => {
  return await Model.create({ ...data, userId });
};

/**
 * Helper function to update user-scoped record
 */
const updateUserScopedRecord = async (Model, userId, resourceId, updateData) => {
  const result = await Model.findOneAndUpdate(
    { _id: resourceId, userId },
    { $set: updateData },
    { new: true, runValidators: true }
  );

  return result;
};

/**
 * Helper function to delete user-scoped record
 */
const deleteUserScopedRecord = async (Model, userId, resourceId) => {
  return await Model.findOneAndDelete({ _id: resourceId, userId });
};

module.exports = {
  attachUserId,
  filterByUser,
  checkOwnership,
  applyScopeToQuery,
  getUserScopedData,
  getUserScopedRecord,
  createUserScopedRecord,
  updateUserScopedRecord,
  deleteUserScopedRecord,
  modelMap
};