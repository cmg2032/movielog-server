-- 영화 평점 서비스 운영 스키마 (member, rating, favorite)
-- 로컬 MySQL의 실제 테이블 구조에서 뽑아 정리했습니다. 엔티티(src/entity)와 컬럼·제약이 일치합니다.
-- 운영에서는 서버가 테이블을 만들지 않으므로(synchronize: false) 이 파일을 RDS에 한 번 실행합니다.
--
-- 실행 예시 (EC2 안에서, 비밀번호는 프롬프트에 입력):
--   mysql -h {RDS_ENDPOINT} -P 3306 -u {DB_USER} -p movie_db < 01_schema.sql
--
-- IF NOT EXISTS라서 이미 테이블이 있으면 건너뜁니다. 기존 데이터를 지우지 않습니다.

CREATE TABLE IF NOT EXISTS `member` (
  `member_id`  BIGINT       NOT NULL AUTO_INCREMENT,
  `email`      VARCHAR(254) NOT NULL,
  `password`   VARCHAR(60)  NOT NULL,                -- bcrypt 해시(60자)
  `nickname`   VARCHAR(50)  NOT NULL,
  `created_at` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`member_id`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `nickname` (`nickname`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `rating` (
  `rating_id`  BIGINT   NOT NULL AUTO_INCREMENT,
  `member_id`  BIGINT   NOT NULL,
  `movie_id`   BIGINT   NOT NULL,                    -- TMDB 영화 ID (우리 DB의 외래 키 아님)
  `score`      TINYINT  NOT NULL,                    -- 1~5
  `comment`    TEXT,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`rating_id`),
  UNIQUE KEY `uk_rating_member_movie` (`member_id`, `movie_id`),   -- 같은 영화에 평점 한 번
  CONSTRAINT `rating_ibfk_1` FOREIGN KEY (`member_id`) REFERENCES `member` (`member_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `favorite` (
  `favorite_id` BIGINT   NOT NULL AUTO_INCREMENT,
  `member_id`   BIGINT   NOT NULL,
  `movie_id`    BIGINT   NOT NULL,                   -- TMDB 영화 ID (우리 DB의 외래 키 아님)
  `created_at`  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`favorite_id`),
  UNIQUE KEY `uk_favorite_member_movie` (`member_id`, `movie_id`), -- 같은 영화 즐겨찾기 한 번
  CONSTRAINT `favorite_ibfk_1` FOREIGN KEY (`member_id`) REFERENCES `member` (`member_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
