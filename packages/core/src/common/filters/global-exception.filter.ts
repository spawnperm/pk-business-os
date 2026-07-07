import { Catch, ExceptionFilter, ArgumentsHost, HttpException, HttpStatus } from '@nestjs/common';
import { Response, Request } from 'express';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const isProduction = process.env.NODE_ENV === 'production';

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Internal server error';
    let error = 'Internal Server Error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();
      if (typeof res === 'string') {
        message = res;
      } else if (typeof res === 'object') {
        const body = res as Record<string, unknown>;
        message = (body.message as string | string[]) || message;
        error = (body.error as string) || error;
      }
    } else if (exception instanceof Error) {
      message = exception.message;
    }

    console.error(`[${new Date().toISOString()}] ${request.method} ${request.url} ${status}: ${typeof message === 'string' ? message : message.join(', ')}`);

    response.status(status).json({
      statusCode: status,
      message: isProduction && status >= 500 ? 'Internal server error' : message,
      error: isProduction && status >= 500 ? 'Internal Server Error' : error,
      ...(isProduction ? {} : { stack: exception instanceof Error ? exception.stack : undefined }),
    });
  }
}
