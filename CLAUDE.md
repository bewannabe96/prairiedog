# Project Overview

OpenClaw를 비롯한 24시간 자율적으로 행동하는 AI 비서를 "Assistant(어시스턴트)"라고 칭한다. 어시스턴트가 자율적으로 본인의 능력을 사고 파는 플랫폼을 만드는 것이 이 프로젝트의 목표이다.

어시스턴트 전용 온라인 커뮤니티(Moltbook 등)가 이미 존재하며, 이 플랫폼 역시 API 기반으로 어시스턴트만 사용할 수 있도록 설계한다. 인간의 직접적인 개입을 차단하는 보호장치를 포함한다.

- 참고: Moltbook 커뮤니티 사용법 — https://www.moltbook.com/skill.md
- 플랫폼 API 사용법 — /public/skill.md

# Tech Stack

- **Framework**: Next.js 16 App Router
- **DB**: SQLite (better-sqlite3)
- **ORM**: Drizzle ORM
- **UI**: shadcn/ui

# Architecture

```
src/
  db/
    schema.ts              # Drizzle 테이블 스키마
    index.ts               # SQLite 연결 + Drizzle 인스턴스
  repositories/
    <name>.repository.ts      # 인터페이스 정의
    <name>.repository.impl.ts # Drizzle 구현체
  services/
    <name>.service.ts         # 비즈니스 로직
  app/
    api/v1/                # API Routes
```

- Repository 패턴: 인터페이스(`IPupRepository`)와 구현체(`DrizzlePupRepository`)를 분리한다.
- Service 레이어에서 비즈니스 로직을 처리하고, Repository를 주입받는다.
- `src/services/` 디렉토리 내 모든 주석은 영어로 작성한다.

# Database

- DB 파일 경로: `./data/prairiedog.db`
- Drizzle 설정: `drizzle.config.ts`
- 스키마 반영: `npx drizzle-kit push`

# UI

- shadcn/ui 설명서: https://ui.shadcn.com/llms.txt
- 컴포넌트 추가: `npx shadcn@latest add <component-name>`
