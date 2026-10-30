import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import type { NextFunction, Request, Response } from 'express';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './filters/http-exception.filter';
import { ResponseInterceptor } from './interceptors/response.interceptor';
import { authError } from './modules/auth/auth-error';
import type { ValidationError } from 'class-validator';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { bufferLogs: true });
  const config = app.get(ConfigService);
  app.set('trust proxy', config.getOrThrow<number>('app.trustProxyHops'));
  app.setGlobalPrefix('api');
  app.enableCors({
    origin: config.getOrThrow<string[]>('app.corsOrigins'),
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    exposedHeaders: ['Retry-After'],
  });
  app.use((_request: Request, response: Response, next: NextFunction) => {
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('X-Frame-Options', 'DENY');
    response.setHeader('Referrer-Policy', 'no-referrer');
    next();
  });
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    forbidUnknownValues: true,
    transform: true,
    validationError: { target: false, value: false },
    exceptionFactory: (validationErrors: ValidationError[]) => authError.validation(flattenValidationErrors(validationErrors)),
  }));
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new ResponseInterceptor());
  if (config.getOrThrow<string>('app.nodeEnv') !== 'production') {
    const document = new DocumentBuilder().setTitle('Clicon API').setVersion('1.0').addBearerAuth().build();
    SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, document));
  }
  await app.listen(config.getOrThrow<number>('app.port'));
}

void bootstrap();

function flattenValidationErrors(errors: ValidationError[], prefix = ''): Record<string, string[]> {
  return Object.fromEntries(errors.flatMap((error) => {
    const path = prefix ? `${prefix}.${error.property}` : error.property;
    const current = error.constraints ? [[path, Object.values(error.constraints)] as const] : [];
    return [...current, ...flattenValidationEntries(error.children ?? [], path)];
  }));
}

function flattenValidationEntries(errors: ValidationError[], prefix: string): Array<readonly [string, string[]]> {
  return errors.flatMap((error) => {
    const path = `${prefix}.${error.property}`;
    const current = error.constraints ? [[path, Object.values(error.constraints)] as const] : [];
    return [...current, ...flattenValidationEntries(error.children ?? [], path)];
  });
}
