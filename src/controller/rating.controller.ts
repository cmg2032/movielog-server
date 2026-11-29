import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { RatingService } from '../service/rating.service.js';
import { CreateRatingDto } from '../dto/create-rating.dto.js';
import { UpdateRatingDto } from '../dto/update-rating.dto.js';
import { ApiResponse } from '../common/api-response.js';
import {
  ApiAuthRequired,
  ApiFailResponse,
  ApiSuccessResponse,
  ApiValidationFailResponse,
  RATING_EXAMPLE,
} from '../common/swagger.js';
import { AuthGuard } from '../guard/auth.guard.js';
import type { AuthenticatedRequest } from '../guard/auth.guard.js';

// 경로가 /members/... 와 /ratings/... 로 나뉘므로 괄호를 비우고 메서드마다 전체 경로를 적습니다
// 공개 API와 토큰이 필요한 API가 섞여 있어서, 자물쇠(ApiAuthRequired)는 메서드마다 붙입니다
@ApiTags('평점')
@Controller()
export class RatingController {
  constructor(private readonly ratingService: RatingService) {}

  // 내 평점 목록: 토큰의 memberId로 조회합니다.
  // 고정 경로(me)는 변수 경로(:memberId)보다 위에 둬야 'me'가 ParseIntPipe에 걸리지 않습니다.
  @ApiOperation({
    summary: '내 평점 목록 조회',
    description:
      '🔒 토큰 필요. 로그인한 회원이 남긴 평점을 최신순으로 조회합니다.',
  })
  @ApiAuthRequired()
  @ApiSuccessResponse(200, '요청에 성공했습니다.', [RATING_EXAMPLE])
  @Get('members/me/ratings')
  @UseGuards(AuthGuard)
  async getMyRatings(@Req() request: AuthenticatedRequest) {
    return ApiResponse.ok(
      await this.ratingService.getRatingsByMember(request.memberId),
    );
  }

  // 5주차에 만든 유저별 평점 조회입니다. 공개 API라 AuthGuard를 붙이지 않습니다.
  @ApiOperation({
    summary: '유저별 평점 목록 조회',
    description:
      '🔓 토큰 불필요(공개 API). 특정 회원이 남긴 평점을 최신순으로 조회합니다.',
  })
  @ApiSuccessResponse(200, '요청에 성공했습니다.', [RATING_EXAMPLE])
  @ApiFailResponse(404, 'MEMBER404_1', '해당 회원을 찾을 수 없습니다.')
  @Get('members/:memberId/ratings')
  async getMemberRatings(@Param('memberId', ParseIntPipe) memberId: number) {
    return ApiResponse.ok(
      await this.ratingService.getRatingsByMember(memberId),
    );
  }

  // 경로에서 members/:memberId가 사라지고 memberId는 Guard가 담아둔 값을 씁니다
  @ApiOperation({
    summary: '평점 등록',
    description:
      '🔒 토큰 필요. 로그인한 회원이 영화 하나에 평점을 남깁니다. 같은 영화에는 한 번만 남길 수 있습니다.',
  })
  @ApiAuthRequired()
  @ApiSuccessResponse(201, '평점을 등록했습니다.', RATING_EXAMPLE)
  @ApiValidationFailResponse('별점은 1점 이상이어야 합니다.')
  @ApiFailResponse(409, 'RATING409_1', '이미 이 영화에 평점을 남기셨습니다.')
  @Post('ratings')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CreateRatingDto,
  ) {
    const result = await this.ratingService.create(request.memberId, dto);
    return ApiResponse.created(result, '평점을 등록했습니다.');
  }

  @ApiOperation({
    summary: '평점 수정',
    description:
      '🔒 토큰 필요. 본인이 작성한 평점의 별점과 한줄평을 수정합니다.',
  })
  @ApiAuthRequired()
  @ApiSuccessResponse(200, '평점을 수정했습니다.', RATING_EXAMPLE)
  @ApiValidationFailResponse('별점은 5점 이하여야 합니다.')
  @ApiFailResponse(
    403,
    'RATING403_1',
    '본인이 작성한 평점만 수정하거나 삭제할 수 있습니다.',
  )
  @ApiFailResponse(404, 'RATING404_1', '해당 평점을 찾을 수 없습니다.')
  @Patch('ratings/:ratingId')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async update(
    @Req() request: AuthenticatedRequest,
    @Param('ratingId', ParseIntPipe) ratingId: number,
    @Body() dto: UpdateRatingDto,
  ) {
    const result = await this.ratingService.update(
      request.memberId,
      ratingId,
      dto,
    );
    return ApiResponse.ok(result, '평점을 수정했습니다.');
  }

  // 응답 바디(isSuccess/code/message)가 항상 있으므로 204 대신 200을 씁니다
  @ApiOperation({
    summary: '평점 삭제',
    description: '🔒 토큰 필요. 본인이 작성한 평점을 삭제합니다.',
  })
  @ApiAuthRequired()
  @ApiSuccessResponse(200, '평점을 삭제했습니다.', null)
  @ApiFailResponse(
    403,
    'RATING403_1',
    '본인이 작성한 평점만 수정하거나 삭제할 수 있습니다.',
  )
  @ApiFailResponse(404, 'RATING404_1', '해당 평점을 찾을 수 없습니다.')
  @Delete('ratings/:ratingId')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async delete(
    @Req() request: AuthenticatedRequest,
    @Param('ratingId', ParseIntPipe) ratingId: number,
  ) {
    await this.ratingService.delete(request.memberId, ratingId);
    return ApiResponse.ok(null, '평점을 삭제했습니다.');
  }
}
