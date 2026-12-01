export default class AppError extends Error {
  constructor(message, statusCode = 400, options) {
    super(message, options);
    this.statusCode = statusCode;
    this.isOperational = true;
  }
}
