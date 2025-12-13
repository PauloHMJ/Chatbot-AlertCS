class BaseError extends Error {
  public readonly name: string;
  public readonly isOperational: boolean;

  constructor(
    name: string,
    description: string,
    isOperational: boolean
  ) {
    super(description);
    Object.setPrototypeOf(this, new.target.prototype);

    this.name = name;
    this.isOperational = isOperational;

    Error.captureStackTrace(this);
  }
}

export class ProviderError extends BaseError {
  public readonly statusCode: number
  public readonly provider: string;

  constructor(
    statusCode: number,
    provider: string,
    name: string,
    description: string = 'internal server error',
    isOperational = true,
  ) {
    super(name, description, isOperational);
    this.statusCode = statusCode;
    this.provider = provider
  }
}
