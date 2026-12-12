# RainbowSoft 홈페이지

피규어 큐레이터, 뮤직 큐레이터, samlgate를 소개하는 회사 홈페이지입니다. `public/`의 정적 파일을 Cloudflare Worker `rainbowsoft-home`의 Static Assets로 배포합니다. Worker 스크립트와 서버 바인딩 없이 정적 파일만 제공합니다.

- 피규어 큐레이터: 캐릭터와 작품을 기준으로 피규어·굿즈를 찾아 판매처별 가격과 재고를 비교.
- 뮤직 큐레이터: 곡과 아티스트, YouTube 원곡·커버 탐색 및 일부 곡의 가사 학습.
- samlgate: 브라우저 SAML 로그인으로 AWS 임시 자격 증명을 발급받는 오픈소스 CLI. 제품 사이트 원본은 `D:\rainbowsoft\samlgate\site`에서 관리하고 해당 저장소의 `.github/workflows/pages.yml`로 GitHub Pages에 배포합니다.

홈페이지는 각 서비스의 색과 마스코트를 적용한 소개 패널을 표시합니다. 마스코트와 RainbowSoft 워드마크는 `public/brand/`에서 제공합니다. 서비스 링크와 회사 정보는 홈, 지원, 개인정보처리방침, 이용약관 페이지의 푸터에 표시합니다.

`public/privacy/`와 `public/terms/`는 뮤직 큐레이터, samlgate와 회사 홈페이지에 함께 적용되는 개인정보처리방침과 이용약관입니다. 피규어 큐레이터는 figure-curator.com의 `/privacy`와 `/terms`에서 자기 방침과 약관을 따로 두므로, 회사 페이지에는 그 링크만 둡니다. 방침이나 약관을 바꾸면 시행일과 각 페이지 끝의 변경 내역도 함께 고칩니다.

## 공통 푸터 관리

[서비스 링크와 회사 정보](shared/footer/content.json), [HTML 템플릿](shared/footer/render.mjs), [공통 CSS](shared/footer/footer.css)는 이 저장소에서 수정합니다. RainbowSoft 홈의 서비스 버튼 주소와 지원 페이지의 문의 이메일도 이 데이터를 사용합니다.

```text
rainbowsoft/
  rainbowsoft.co.kr/
  figurecurator/
  music-curator/
  samlgate/
```

위와 같이 저장소들을 같은 상위 폴더에 두고, RainbowSoft 홈 저장소에서 Node.js로 생성과 검사를 실행합니다.

```powershell
node scripts/sync-footer.mjs
node scripts/sync-footer.mjs --check
```

이 명령은 RainbowSoft 홈, 뮤직 큐레이터, samlgate 저장소의 푸터 HTML 또는 모듈, 공통 CSS와 워드마크를 갱신합니다. 피규어 큐레이터는 자체 개인정보처리방침·이용약관 링크가 있는 푸터를 `src/worker.tsx`에서 직접 그리고 푸터 CSS와 워드마크도 자기 저장소에서 관리하므로, 이 스크립트가 건드리지 않습니다. 각 저장소의 변경을 검토하고 생성 결과를 함께 커밋합니다. 사이트별 푸터 색은 각 저장소의 `--rb-footer-*` CSS 변수로 조절합니다. 배포 시 각 사이트는 자기 저장소에 포함된 파일을 사용합니다.

## 검증 및 배포

이 저장소에서 사용하던 Wrangler 4.156.0을 유지합니다.

```powershell
npx wrangler@4.156.0 dev --infer-origin-from-routes=false
npx wrangler@4.156.0 deploy --dry-run
npx wrangler@4.156.0 deploy
```

로컬 런타임이 compatibility date를 지원하지 않으면 미리보기에만 `--compatibility-date 2026-10-30`을 추가합니다. 배포는 RainbowSoft 도메인이 있는 Cloudflare 계정에서 실행합니다. 인증 만료 시 `npx wrangler@4.156.0 login`으로 다시 로그인합니다.

회사 사이트의 HTTP·www 요청은 기존 Cloudflare Redirect Rule `canonical_rainbowsoft_host`로 기본 HTTPS 주소에 연결합니다. 나머지 리다이렉트도 같은 zone의 Single Redirects 규칙으로 관리합니다. `/samlgate`, `/samlgate/`, `/samlgate/index.html`은 `https://samlgate.rainbowsoft.co.kr/`로, 이전 `/oshi-atlas`와 `/oshi-atlas/` 주소는 홈페이지로 연결합니다. 이전 samlgate README 링크도 규칙에서 처리하며, 모든 규칙은 원래 쿼리 문자열과 상태 코드를 보존합니다.

이 저장소에서 관리하는 세 규칙의 정의는 `cloudflare/redirect-rules.json`에 있습니다. 기존 `canonical_rainbowsoft_host` 규칙 다음에 적용합니다. Wrangler 배포는 zone 규칙을 배포하지 않으므로, 규칙 변경 시 Cloudflare 대시보드 또는 Rulesets API로 별도 반영해야 합니다. JSON의 `rules`로 전체 ruleset을 덮어쓰지 말고 `ref`로 해당 규칙만 추가·수정하여 기존 정규화 규칙을 보존하세요. 로컬 `wrangler dev`에서는 zone 리다이렉트가 적용되지 않습니다.

`/privacy`와 `/terms`를 피규어 큐레이터 정책으로 보내던 `rainbowsoft_privacy`·`rainbowsoft_terms` 규칙은 정의에서 뺐습니다. 회사의 개인정보처리방침과 이용약관이 뮤직 큐레이터, samlgate와 회사 홈페이지를 다루고, 피규어 큐레이터는 figure-curator.com에서 자기 방침과 약관을 따로 둡니다. 대시보드에 두 규칙이 남아 있다면 삭제하세요.

samlgate의 GitHub Pages custom domain은 `samlgate.rainbowsoft.co.kr`이며 Cloudflare DNS에서 `figurecurator.github.io`를 가리킵니다. 회사 Worker에 samlgate custom domain을 다시 추가하지 마세요. 헤더의 문의 메뉴는 회사와 제품 문의를 안내하는 지원 페이지로 연결합니다.
