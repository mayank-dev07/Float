import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(helmet());
  app.use(cookieParser());
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  // Internal routes: web origin with credentials. /v1/* (widget on client sites): any origin, no credentials.
  app.enableCors((req: { url?: string }, cb: (e: Error | null, o?: object) => void) => {
    if (req.url?.startsWith('/v1/')) return cb(null, { origin: true, credentials: false });
    cb(null, { origin: process.env.WEB_ORIGIN ?? 'http://localhost:3000', credentials: true });
  });
  SwaggerModule.setup(
    'docs',
    app,
    SwaggerModule.createDocument(app, new DocumentBuilder().setTitle('Float API').setVersion('0.1.0').build()),
  );
  await app.listen(process.env.PORT ?? 4000);
}
bootstrap();
