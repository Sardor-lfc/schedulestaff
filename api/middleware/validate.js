const { sendError } = require('../utils/httpError');

function describe(issue) {
  const field = issue.path.join('.');
  if (issue.code === 'invalid_type' && issue.received === 'undefined') {
    return `${field} is required`;
  }
  return field ? `${field}: ${issue.message}` : issue.message;
}

function validate(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source] || {});

    if (!result.success) {
      const problems = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: describe(issue)
      }));
      return sendError(res, 400, problems[0].message, problems);
    }

    req[source] = result.data;
    next();
  };
}

module.exports = validate;
