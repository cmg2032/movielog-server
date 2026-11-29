import { ApiProperty } from '@nestjs/swagger';
import {
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

// 수정할 때는 movieId를 바꾸지 않으므로 score와 comment만 받습니다.
export class UpdateRatingDto {
  @ApiProperty({ description: '별점 (1~5 정수)', example: 4 })
  @IsInt({ message: '별점은 정수여야 합니다.' })
  @Min(1, { message: '별점은 1점 이상이어야 합니다.' })
  @Max(5, { message: '별점은 5점 이하여야 합니다.' })
  score: number;

  @ApiProperty({
    description: '한줄평 (선택, 500자 이하)',
    example: '두 번째 보니 더 좋네요',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500, { message: '후기는 500자 이하여야 합니다.' })
  comment?: string;
}
