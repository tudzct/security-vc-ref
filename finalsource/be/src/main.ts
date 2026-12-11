import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import type { NextFunction, Request, Response } from 'express';
import { json, urlencoded } from 'express';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './filters/http-exception.filter';
import { ResponseInterceptor } from './interceptors/response.interceptor';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { bufferLogs: true, bodyParser: false });
  app.use(['/api/v1/auth/login', '/api/v1/auth/change-password'], (request: Request, _response: Response, next: NextFunction) => {
    if (!request.is('application/json')) { next(); return; }
    const chunks: Buffer[] = []; let bytes = 0; let oversized = false;
    request.on('data', (chunk: Buffer) => {
      bytes += chunk.length;
      if (bytes > 102_400) { oversized = true; chunks.length = 0; }
      else if (!oversized) chunks.push(chunk);
    });
    request.on('end', () => {
      try { request.body = oversized ? {} : JSON.parse(Buffer.concat(chunks).toString('utf8')) as unknown; }
      catch { request.body = {}; }
      next();
    });
    request.on('error', next);
  });
  app.use(json());
  app.use(urlencoded({ extended: true }));
  const config = app.get(ConfigService);
  app.setGlobalPrefix('api');
  app.enableCors({
    origin: config.getOrThrow<string[]>('app.corsOrigins'),
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Wishlist-Credential'],
    exposedHeaders: ['Retry-After'],
  });
  app.use((_request: Request, response: Response, next: NextFunction) => {
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('X-Frame-Options', 'DENY');
    response.setHeader('Referrer-Policy', 'no-referrer');
    next();
  });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true, exceptionFactory: (errors) => {
    const fields: Record<string, string[]> = {};
    for (const error of errors) fields[error.property] = Object.values(error.constraints ?? {});
    return new BadRequestException({ code: 'VALIDATION_ERROR', message: 'Please correct the highlighted fields.', errors: fields });
  } }));
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new ResponseInterceptor());
  if (config.getOrThrow<string>('app.nodeEnv') !== 'production') {
    const document = new DocumentBuilder().setTitle('Clicon API').setVersion('1.0').addBearerAuth().build();
    SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, document));
  }
  await app.listen(config.getOrThrow<number>('app.port'));
  app.flushLogs();
}

void bootstrap();
