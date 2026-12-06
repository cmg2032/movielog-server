import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';

import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

import { Member } from './entity/member.entity.js';
import { Rating } from './entity/rating.entity.js';
import { MemberController } from './controller/member.controller.js';
import { RatingController } from './controller/rating.controller.js';
import { MemberService } from './service/member.service.js';
import { RatingService } from './service/rating.service.js';
import { AuthController } from './controller/auth.controller.js';
import { AuthService } from './service/auth.service.js';
import { Favorite } from './entity/favorite.entity.js';
import { FavoriteController } from './controller/favorite.controller.js';
import { FavoriteService } from './service/favorite.service.js';
import { MovieRecordController } from './controller/movie-record.controller.js';
import { MovieRecordService } from './service/movie-record.service.js';

@Module({
  imports: [
    // NODE_ENV=production이면 .env.production(EC2에만 있는 운영 값), 아니면 .env.local(내 컴퓨터)을 읽습니다.
    // 파일이 없으면 EC2 실행 환경에 직접 넣은 환경 변수(process.env)만으로도 동작합니다.
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath:
        process.env.NODE_ENV === 'production'
          ? '.env.production'
          : '.env.local',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'mysql',
        host: configService.getOrThrow('DB_HOST'),
        port: Number(configService.get<string>('DB_PORT') ?? 3306),
        username: configService.getOrThrow('DB_USER'),
        password: configService.getOrThrow('DB_PASSWORD'),
        database: configService.getOrThrow('DB_NAME'),
        autoLoadEntities: true,
        // 운영 RDS의 테이블을 만들거나 지우지 않습니다. 스키마는 db/01_schema.sql로 준비합니다.
        synchronize: false,
        bigNumberStrings: false, // BIGINT를 문자열이 아닌 숫자로 반환
      }),
    }),
    TypeOrmModule.forFeature([Member, Rating, Favorite]),
    JwtModule.registerAsync({
      global: true, // 전역 등록: 어느 서비스에서든 JwtService 주입 가능
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.getOrThrow<string>('JWT_SECRET'),
        signOptions: {
          // 환경변수는 문자열이므로 초 단위 숫자로 변환
          expiresIn: Number(
            configService.get<string>('JWT_ACCESS_EXPIRATION') ?? 3600,
          ),
        },
      }),
    }),
  ],
  controllers: [
    AppController,
    MemberController,
    RatingController,
    AuthController,
    FavoriteController,
    MovieRecordController,
  ],
  providers: [
    AppService,
    MemberService,
    RatingService,
    AuthService,
    FavoriteService,
    MovieRecordService,
  ],
})
export class AppModule {}
