const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

/** Put after a list of express-validator chains. Responds 422 with a field-by-field list. */
module.exports = (req, _res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  const errors = result.array().map((e) => ({ field: e.path, message: e.msg }));
  return next(new ApiError(422, errors[0].message, errors));
};
