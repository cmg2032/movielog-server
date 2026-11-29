import { ApiProperty } from '@nestjs/swagger';
import {
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateRatingDto {
  @ApiProperty({ description: 'TMDB 영화 ID', example: 550 })
  @IsInt({ message: 'movieId는 정수여야 합니다.' })
  @Min(1, { message: 'movieId는 1 이상이어야 합니다.' })
  movieId: number;

  @ApiProperty({ description: '별점 (1~5 정수)', example: 5 })
  @IsInt({ message: '별점은 정수여야 합니다.' })
  @Min(1, { message: '별점은 1점 이상이어야 합니다.' })
  @Max(5, { message: '별점은 5점 이하여야 합니다.' })
  score: number;

  @ApiProperty({
    description: '한줄평 (선택, 500자 이하)',
    example: '다시 봐도 좋은 영화',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500, { message: '후기는 500자 이하여야 합니다.' })
  comment?: string;
}
