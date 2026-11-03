const express = require('express');

const METHODS = ['get', 'post', 'put', 'patch', 'delete'];

function catchErrors(handler) {
  if (typeof handler !== 'function' || handler.length === 4) return handler;

  return (req, res, next) => {
    try {
      const result = handler(req, res, next);
      if (result && typeof result.catch === 'function') result.catch(next);
    } catch (err) {
      next(err);
    }
  };
}

function createRouter() {
  const router = express.Router();

  for (const method of METHODS) {
    const original = router[method].bind(router);
    router[method] = (path, ...handlers) => original(path, ...handlers.flat().map(catchErrors));
  }

  return router;
}

module.exports = createRouter;
