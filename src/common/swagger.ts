import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth, ApiResponse } from '@nestjs/swagger';

// Swagger 응답 예시를 API마다 길게 반복하지 않으려고 만든 헬퍼입니다.
// 우리 응답은 항상 { isSuccess, code, message, result } 모양이라 값만 바꿔 끼우면 됩니다.

/** 성공 응답 예시 */
export function ApiSuccessResponse(
  status: 200 | 201,
  message: string,
  result: unknown,
) {
  return ApiResponse({
    status,
    description: message,
    schema: {
      example: {
        isSuccess: true,
        code: `COMMON${status}`,
        message,
        result,
      },
    },
  });
}

/** 실패 응답 예시: 상태 코드와 code를 함께 적습니다 */
export function ApiFailResponse(
  status: number,
  code: string,
  message: string,
  description = message,
) {
  return ApiResponse({
    status,
    description: `${code} - ${description}`,
    schema: {
      example: { isSuccess: false, code, message, result: null },
    },
  });
}

/**
 * 토큰이 필요한 API에 붙입니다.
 * 자물쇠(Authorize에 넣은 토큰을 실어 보냄)와 401 응답 예시를 한 번에 붙입니다.
 */
export function ApiAuthRequired() {
  return applyDecorators(
    ApiBearerAuth('bearerAuth'),
    ApiFailResponse(
      401,
      'AUTH401_2',
      '로그인이 필요한 요청입니다.',
      '토큰이 없음 (위조: AUTH401_3, 만료: AUTH401_4)',
    ),
  );
}

/** 요청 값 검증 실패(ValidationPipe) 응답 예시 */
export function ApiValidationFailResponse(message: string) {
  return ApiResponse({
    status: 400,
    description: 'COMMON400 - 요청 값 검증 실패',
    schema: {
      example: {
        isSuccess: false,
        code: 'COMMON400',
        message,
        result: [message],
      },
    },
  });
}

// 여러 API에서 같이 쓰는 응답 result 예시입니다.
export const RATING_EXAMPLE = {
  ratingId: 1,
  movieId: 550,
  score: 5,
  comment: '다시 봐도 좋은 영화',
  createdAt: '2026-11-29T21:00:00.000Z',
  updatedAt: '2026-11-29T21:00:00.000Z',
};

export const FAVORITE_EXAMPLE = {
  favoriteId: 1,
  movieId: 550,
  createdAt: '2026-11-29T21:00:00.000Z',
};

export const MEMBER_INFO_EXAMPLE = {
  email: 'challenger@umc.com',
  nickname: '영화조아',
  createdAt: '2026-11-29T21:00:00.000Z',
};
