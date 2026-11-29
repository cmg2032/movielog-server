import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { MemberService } from '../service/member.service.js';
import { CreateMemberDto } from '../dto/create-member.dto.js';
import { MemberUpdateRequestDto } from '../dto/member-update-request.dto.js';
import { ApiResponse } from '../common/api-response.js';
import {
  ApiAuthRequired,
  ApiFailResponse,
  ApiSuccessResponse,
  ApiValidationFailResponse,
  MEMBER_INFO_EXAMPLE,
} from '../common/swagger.js';
import { AuthGuard } from '../guard/auth.guard.js';
import type { AuthenticatedRequest } from '../guard/auth.guard.js';

@ApiTags('회원')
@Controller('members')
export class MemberController {
  constructor(private readonly memberService: MemberService) {}

  // 고정 경로(/me)는 변수 경로보다 위에 둡니다
  @ApiOperation({
    summary: '내 정보 조회',
    description:
      '🔒 토큰 필요. 로그인한 회원의 이메일, 닉네임, 가입일을 조회합니다.',
  })
  @ApiAuthRequired()
  @ApiSuccessResponse(200, '회원 정보를 조회했습니다.', MEMBER_INFO_EXAMPLE)
  @ApiFailResponse(404, 'MEMBER404_1', '해당 회원을 찾을 수 없습니다.')
  @Get('me')
  @UseGuards(AuthGuard) // 이 줄이 없으면 토큰 없이도 호출됩니다
  async getMyInfo(@Req() request: AuthenticatedRequest) {
    // Guard가 request.memberId에 담아둔 값을 꺼냅니다
    const result = await this.memberService.getMyInfo(request.memberId);
    return ApiResponse.ok(result, '회원 정보를 조회했습니다.');
  }

  @ApiOperation({
    summary: '내 정보 수정',
    description: '🔒 토큰 필요. 로그인한 회원의 닉네임을 변경합니다.',
  })
  @ApiAuthRequired()
  @ApiSuccessResponse(200, '회원 정보를 수정했습니다.', MEMBER_INFO_EXAMPLE)
  @ApiValidationFailResponse('닉네임은 2자 이상 12자 이하여야 합니다.')
  @ApiFailResponse(404, 'MEMBER404_1', '해당 회원을 찾을 수 없습니다.')
  @ApiFailResponse(409, 'MEMBER409_1', '이미 사용 중인 닉네임입니다.')
  @Patch('me')
  @UseGuards(AuthGuard)
  async updateMyInfo(
    @Req() request: AuthenticatedRequest,
    @Body() dto: MemberUpdateRequestDto,
  ) {
    const result = await this.memberService.updateMyInfo(request.memberId, dto);
    return ApiResponse.ok(result, '회원 정보를 수정했습니다.');
  }

  @ApiOperation({
    summary: '닉네임 중복 확인',
    description:
      '🔓 토큰 불필요(공개 API). 사용할 수 있는 닉네임이면 available: true입니다.',
  })
  @ApiSuccessResponse(200, '요청에 성공했습니다.', { available: true })
  @Get('nickname/:nickname')
  async checkNickname(@Param('nickname') nickname: string) {
    return ApiResponse.ok(await this.memberService.checkNickname(nickname));
  }

  @ApiOperation({
    summary: '이메일 중복 확인',
    description:
      '🔓 토큰 불필요(공개 API). 사용할 수 있는 이메일이면 available: true입니다.',
  })
  @ApiSuccessResponse(200, '요청에 성공했습니다.', { available: true })
  @Get('email/:email')
  async checkEmail(@Param('email') email: string) {
    return ApiResponse.ok(await this.memberService.checkEmail(email));
  }

  @ApiOperation({
    summary: '회원가입',
    description:
      '이메일, 비밀번호, 닉네임으로 회원을 등록합니다. 토큰이 없어도 호출할 수 있는 공개 API입니다.',
  })
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async signUp(@Body() dto: CreateMemberDto) {
    const result = await this.memberService.signUp(dto);
    return ApiResponse.created(result, '회원가입에 성공했습니다.');
  }
}
