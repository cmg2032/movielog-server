import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ApiException } from '../exception/api.exception.js';
import { Member } from '../entity/member.entity.js';
import { Rating } from '../entity/rating.entity.js';
import { RatingService } from './rating.service.js';

describe('RatingService', () => {
  let ratingService: RatingService;

  // 진짜 DB 대신 들어갈 가짜 Repository입니다.
  const ratingRepository = {
    findOne: jest.fn(),
    save: jest.fn(),
    create: jest.fn(),
  };
  const memberRepository = {
    findOneBy: jest.fn(),
  };

  const me = { memberId: 1, nickname: '영화조아' } as Member;
  const other = { memberId: 2, nickname: '다른사람' } as Member;

  beforeEach(async () => {
    jest.clearAllMocks(); // 앞 테스트에서 기억한 호출 기록을 지웁니다

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RatingService,
        { provide: getRepositoryToken(Rating), useValue: ratingRepository },
        { provide: getRepositoryToken(Member), useValue: memberRepository },
      ],
    }).compile();

    ratingService = module.get<RatingService>(RatingService);
  });

  it('이미 평점을 남긴 영화에 다시 등록하면 409 RATING409_1 예외를 던지고 저장하지 않는다', async () => {
    // given: 회원은 존재하고, 이 회원이 550번 영화에 이미 평점을 남긴 상황
    memberRepository.findOneBy.mockResolvedValue(me);
    ratingRepository.findOne.mockResolvedValue({
      ratingId: 1,
      movieId: 550,
      score: 4,
      member: me,
    });

    // when: 같은 영화에 평점을 다시 등록하면
    const result = ratingService.create(me.memberId, {
      movieId: 550,
      score: 5,
    });

    // then: 상태 코드 409와 code RATING409_1 예외가 나고, 저장은 시도조차 하지 않는다
    await expect(result).rejects.toBeInstanceOf(ApiException);
    await expect(result).rejects.toMatchObject({ code: 'RATING409_1' });
    await expect(result).rejects.toHaveProperty('status', 409);
    expect(ratingRepository.save).not.toHaveBeenCalled();
  });

  it('남이 작성한 평점을 수정하면 403 RATING403_1 예외를 던지고 저장하지 않는다', async () => {
    // given: 1번 평점은 다른 회원(memberId 2)이 작성한 것
    ratingRepository.findOne.mockResolvedValue({
      ratingId: 1,
      movieId: 550,
      score: 4,
      comment: '원래 한줄평',
      member: other,
    });

    // when: 나(memberId 1)가 그 평점을 수정하려고 하면
    const result = ratingService.update(me.memberId, 1, {
      score: 1,
      comment: '몰래 바꾼 한줄평',
    });

    // then: 상태 코드 403과 code RATING403_1 예외가 나고, 저장은 시도조차 하지 않는다
    await expect(result).rejects.toBeInstanceOf(ApiException);
    await expect(result).rejects.toMatchObject({ code: 'RATING403_1' });
    await expect(result).rejects.toHaveProperty('status', 403);
    expect(ratingRepository.save).not.toHaveBeenCalled();
  });
});
