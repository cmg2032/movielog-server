import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreateFavoriteDto } from '../dto/create-favorite.dto.js';
import {
  ApiFailResponse,
  ApiSuccessResponse,
  ApiValidationFailResponse,
  FAVORITE_EXAMPLE,
} from '../common/swagger.js';
import { ApiResponse } from '../common/api-response.js';
import { AuthGuard } from '../guard/auth.guard.js';
import type { AuthenticatedRequest } from '../guard/auth.guard.js';
import { FavoriteService } from '../service/favorite.service.js';

// 즐겨찾기 API는 전부 로그인이 필요하므로 클래스에 Guard를 붙입니다
@ApiTags('즐겨찾기')
@ApiBearerAuth('bearerAuth') // 이 컨트롤러의 모든 API가 토큰을 요구합니다
@Controller('favorites')
@UseGuards(AuthGuard)
export class FavoriteController {
  constructor(private readonly favoriteService: FavoriteService) {}

  @ApiOperation({
    summary: '즐겨찾기 등록',
    description:
      '🔒 토큰 필요. 토큰의 주인인 회원이 TMDB 영화 ID 하나를 즐겨찾기에 추가합니다.',
  })
  // NestJS는 컨트롤러가 돌려주는 객체의 모양을 실행 중에 알 수 없어서, 응답 예시를 직접 적어줍니다.
  // (예시 모양은 src/common/swagger.ts의 헬퍼가 만들어 줍니다)
  @ApiSuccessResponse(201, '즐겨찾기를 등록했습니다.', FAVORITE_EXAMPLE)
  @ApiValidationFailResponse('영화 ID는 양수여야 합니다.')
  @ApiFailResponse(401, 'AUTH401_2', '로그인이 필요한 요청입니다.')
  @ApiFailResponse(404, 'MEMBER404_1', '해당 회원을 찾을 수 없습니다.')
  @ApiFailResponse(409, 'FAVORITE409_1', '이미 이 영화를 즐겨찾기하셨습니다.')
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CreateFavoriteDto,
  ) {
    const result = await this.favoriteService.create(request.memberId, dto);
    return ApiResponse.created(result, '즐겨찾기를 등록했습니다.');
  }

  @ApiOperation({
    summary: '내 즐겨찾기 목록 조회',
    description:
      '🔒 토큰 필요. 로그인한 회원이 즐겨찾기한 영화를 최신순으로 조회합니다. 없으면 빈 배열입니다.',
  })
  @ApiSuccessResponse(200, '내 즐겨찾기 목록을 조회했습니다.', [
    FAVORITE_EXAMPLE,
  ])
  @ApiFailResponse(401, 'AUTH401_2', '로그인이 필요한 요청입니다.')
  @Get()
  @HttpCode(HttpStatus.OK)
  async getMyFavorites(@Req() request: AuthenticatedRequest) {
    const result = await this.favoriteService.getMyFavorites(request.memberId);
    return ApiResponse.ok(result, '내 즐겨찾기 목록을 조회했습니다.');
  }

  @ApiOperation({
    summary: '즐겨찾기 여부 조회',
    description:
      '🔒 토큰 필요. 이 영화를 즐겨찾기했는지 확인합니다. 즐겨찾기하지 않았어도 404가 아니라 isFavorite: false로 응답합니다.',
  })
  @ApiSuccessResponse(200, '즐겨찾기 여부를 조회했습니다.', {
    isFavorite: true,
  })
  @ApiFailResponse(401, 'AUTH401_2', '로그인이 필요한 요청입니다.')
  @Get(':movieId')
  @HttpCode(HttpStatus.OK)
  async getStatus(
    @Req() request: AuthenticatedRequest,
    @Param('movieId', ParseIntPipe) movieId: number,
  ) {
    const result = await this.favoriteService.getStatus(
      request.memberId,
      movieId,
    );
    return ApiResponse.ok(result, '즐겨찾기 여부를 조회했습니다.');
  }

  @ApiOperation({
    summary: '즐겨찾기 해제',
    description:
      '🔒 토큰 필요. 즐겨찾기한 영화를 목록에서 뺍니다. 경로의 값은 favoriteId가 아니라 TMDB 영화 ID입니다.',
  })
  @ApiSuccessResponse(200, '즐겨찾기를 해제했습니다.', null)
  @ApiFailResponse(401, 'AUTH401_2', '로그인이 필요한 요청입니다.')
  @ApiFailResponse(404, 'FAVORITE404_1', '즐겨찾기한 영화를 찾을 수 없습니다.')
  @Delete(':movieId')
  @HttpCode(HttpStatus.OK)
  async delete(
    @Req() request: AuthenticatedRequest,
    @Param('movieId', ParseIntPipe) movieId: number,
  ) {
    await this.favoriteService.delete(request.memberId, movieId);
    return ApiResponse.ok(null, '즐겨찾기를 해제했습니다.');
  }
}
