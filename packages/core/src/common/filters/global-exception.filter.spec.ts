import { GlobalExceptionFilter } from './global-exception.filter';
import { HttpException, HttpStatus } from '@nestjs/common';

describe('GlobalExceptionFilter', () => {
  let filter: GlobalExceptionFilter;
  let mockJson: jest.Mock;
  let mockStatus: jest.Mock;
  let mockResponse: any;
  let mockRequest: any;
  let mockHost: any;

  let originalEnv: string | undefined;

  beforeEach(() => {
    originalEnv = process.env.NODE_ENV;
    mockJson = jest.fn();
    mockStatus = jest.fn().mockReturnValue({ json: mockJson });
    mockResponse = { status: mockStatus };
    mockRequest = { method: 'GET', url: '/test' };
    mockHost = {
      switchToHttp: () => ({
        getResponse: () => mockResponse,
        getRequest: () => mockRequest,
      }),
    };
    filter = new GlobalExceptionFilter();
  });

  afterEach(() => {
    process.env.NODE_ENV = originalEnv;
  });

  it('should return 500 with stack in dev mode', () => {
    process.env.NODE_ENV = 'development';
    const error = new Error('test error');
    filter.catch(error, mockHost);
    expect(mockStatus).toHaveBeenCalledWith(500);
    expect(mockJson).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 500,
        message: 'test error',
        stack: expect.any(String),
      }),
    );
  });

  it('should return 500 without stack in production', () => {
    process.env.NODE_ENV = 'production';
    const error = new Error('test error');
    filter.catch(error, mockHost);
    expect(mockStatus).toHaveBeenCalledWith(500);
    expect(mockJson).toHaveBeenCalledWith({
      statusCode: 500,
      message: 'Internal server error',
      error: 'Internal Server Error',
    });
  });

  it('should preserve HttpException status and message', () => {
    const httpError = new HttpException('Not Found', HttpStatus.NOT_FOUND);
    filter.catch(httpError, mockHost);
    expect(mockStatus).toHaveBeenCalledWith(404);
    expect(mockJson).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 404,
        message: 'Not Found',
      }),
    );
  });

  it('should handle class-validator BadRequestException', () => {
    const validationError = new HttpException(
      { message: ['name must be a string', 'age is required'], error: 'Bad Request' },
      HttpStatus.BAD_REQUEST,
    );
    filter.catch(validationError, mockHost);
    expect(mockStatus).toHaveBeenCalledWith(400);
    expect(mockJson).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 400,
        message: ['name must be a string', 'age is required'],
        error: 'Bad Request',
      }),
    );
  });

  it('should handle non-Error exceptions gracefully', () => {
    filter.catch('string error', mockHost);
    expect(mockStatus).toHaveBeenCalledWith(500);
  });
});
