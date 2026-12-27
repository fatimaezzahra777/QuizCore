import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('QuizCore API')
    .setDescription('API de QuizCore')
    .setVersion('1.0')
    .build();
  const swaggerApp = app as unknown as Parameters<typeof SwaggerModule.createDocument>[0];
  const document = SwaggerModule.createDocument(swaggerApp, swaggerConfig);
  SwaggerModule.setup('api', swaggerApp, document);

  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
