import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import type { Request, Response, NextFunction } from 'express';
import { AppModule } from './app.module.js';
import { HttpExceptionFilter } from './filter/http-exception.filter.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  app.setGlobalPrefix('v8');

  // 문서의 표지에 해당하는 정보입니다.
  // setGlobalPrefix 뒤에 문서를 만들어야 각 API 경로에 /v8이 붙어서 나옵니다.
  const config = new DocumentBuilder()
    .setTitle('영화 평점 서비스 API')
    .setDescription(
      'UMC 11기 백엔드 워크북에서 만든 회원/평점/즐겨찾기 API 문서입니다.',
    )
    .setVersion('v1')
    // 자물쇠 버튼(Authorize)에 쓸 인증 방식을 등록합니다.
    // 마지막 인자 'bearerAuth'는 각 API에서 @ApiBearerAuth('bearerAuth')로 연결할 때 쓰는 이름입니다.
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      'bearerAuth',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('swagger-ui', app, document); // http://localhost:3000/swagger-ui

  // 허용할 프론트 주소는 환경마다 다르므로 FRONTEND_ORIGIN에서 읽습니다. 여러 개면 쉼표로 구분합니다.
  // 값이 없으면 서버가 켜지지 않아, 운영에서 CORS 설정을 빠뜨린 채 배포되는 일을 막습니다.
  const allowedOrigins = configService
    .getOrThrow<string>('FRONTEND_ORIGIN')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.enableCors({
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalFilters(new HttpExceptionFilter());

  // 요청 로그
  app.use((req: Request, res: Response, next: NextFunction) => {
    res.on('finish', () =>
      console.log(
        `[요청] ${req.method} ${decodeURIComponent(req.originalUrl)} → ${res.statusCode}`,
      ),
    );
    next();
  });

  const port = Number(configService.get<string>('PORT') ?? 3000);
  await app.listen(port);
  console.log(
    `[${configService.get<string>('NODE_ENV') ?? 'local'}] 서버 시작: ${port}번 포트, 허용 Origin: ${allowedOrigins.join(', ')}`,
  );
}
void bootstrap();
