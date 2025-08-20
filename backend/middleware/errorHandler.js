// middleware/errorHandler.js

function errorHandler(err, req, res, next) {
  console.error(err.stack); // log error in server console

  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Something went wrong!",
  });
}

module.exports = errorHandler;
