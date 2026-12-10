# 모드 및 통합

LeviLauncher는 "기본 런처" 수준을 넘어 다양한 모드 작업 흐름을 지원합니다.

## 현재 사용 가능한 기능

=== "Windows"

    - **리소스 가져오기** 버튼, 파일 끌어다 놓기 또는 LeviLauncher로 파일 열기를 통해 모드(`.mcmod`, `.zip` 또는 단일 `.dll`), 월드, 팩, LeviMC 패키지 가져오기([모드와 패키지 가져오기](#import-mods-and-packages) 참조)
    - 설치된 모드 활성화 또는 비활성화
    - 더 이상 필요 없는 모드 삭제
    - CurseForge 탐색 및 가져오기
    - [lip](https://github.com/LiteLDev/lip)과 호환되는 내장 패키지 관리자로 LeviMC 패키지(lip이 쓰는 형식) 설치
    - LeviLamina 등 로더와 함께 사용

    ::: warning 이는 고급 영역입니다
    모드, 로더, 패키지 통합의 호환성은 빠르게 바뀔 수 있으며, 특히 Minecraft 프리뷰(Preview)에서 더욱 그렇습니다. 이를 고급 기능으로 여기고 조금씩 테스트하세요.
    :::

=== "Android"

    - **LeviMC** 및 **외부 모드** 페이지와 CurseForge 콘텐츠 탐색
    - `.so` 파일, `.zip` 모드 패키지 또는 `.levipack` / `.mcmod` 패키지 형태의 모드 가져오기
    - lip과 호환되는 내장 패키지 관리자로 LeviMC 패키지 설치(설정의 **패키지 관리**)
    - FPS Unlocker, FPS Display, CPS Display, Zoom, Auto Sprint 같은 내장 모듈 추가
    - 네이티브 모드(`.so` 라이브러리)를 게임에 로드
    - 격리된 버전에서 모드 환경 유지

    네이티브 모드를 만들고 싶다면 [Your first mod](https://levimc.org/tutorials/develop/first-mod/?platform=android)(영어) 튜토리얼을 따라 하세요.

## 권장 모드 작업 흐름

1. 깨끗하게 격리된 버전부터 시작합니다.
2. 먼저 모드 없이 해당 버전이 정상 실행되는지 확인합니다.
3. 한 번에 모드 하나나 작은 변경 사항만 추가합니다.
4. 변경할 때마다 게임이 잘 실행되는지 다시 테스트합니다.
5. 중요한 월드는 항상 백업해 둡니다.

## 모드와 패키지 가져오기 <Badge platform="windows" /> {#import-mods-and-packages}

모드 페이지와 콘텐츠 페이지의 **리소스 가져오기** 버튼은 `.mcworld`, `.mcpack`, `.mcaddon`, `.mcmod`, `.zip`, `.toml`, `.dll` 또는 폴더 등 어떤 리소스든 받습니다(버튼 메뉴의 **파일 선택…** 또는 **폴더 선택…**). 두 페이지 중 하나에 파일을 끌어다 놓거나 이런 파일을 LeviLauncher로 열어도 같습니다. 파일 선택 창에는 **가져올 수 있는 파일**이 표시되며 `.zip`과 `.dll`도 포함되므로 더 이상 **모든 파일 (\*.\*)**을 고를 필요가 없습니다.

`.zip`이나 폴더는 LeviMC 패키지(루트에 `lip.toml`), 모드(모드 `manifest.json`), 월드(`level.dat`), 팩 순서로 판별됩니다. LeviMC 패키지는 필요한 패키지와 함께 설치되며, `.toml` 패키지 파일만 있으면 모든 파일을 다운로드하는 패키지가 설치됩니다. `tooth.json`만 있는 패키지는 더 이상 가져오지 않습니다.

`.dll`을 가져오면 **DLL 모드 매니페스트 입력** 창이 열립니다. **이름**과 **버전**을 입력하고 **유형**(`preload-native`는 **게임 시작 전에 런처가 불러옵니다**, `native`는 **LeviLamina가 불러옵니다**)을 고른 뒤, 필요하면 **작성자**를 입력하세요. 기록될 `manifest.json`이 미리보기로 표시됩니다.

## CurseForge <Badge platform="windows" />

**리소스 허브** 카드의 **CurseForge**에는 CurseForge의 Minecraft Bedrock 월드, 애드온, 팩, 스킨이 표시되어 런처를 벗어나지 않고 콘텐츠를 찾을 수 있습니다.

격리된 GDK 인스턴스에서 파일을(CurseForge 페이지에서 또는 `curseforge install`로) 설치하면, 필요한 파일과 함께 패키지 `curseforge.com/<프로젝트 ID>`로 설치됩니다. 패키지 관리자가 이를 추적하므로 업데이트와 제거가 가능하며([콘텐츠 관리](./content-management)의 **모든 패키지** 참조), 같은 프로젝트의 다른 파일을 설치하면 교체됩니다. 프로젝트가 두 파일로 함께 공개한 행동 팩과 리소스 팩은 하나의 패키지로 함께 설치됩니다. UWP 인스턴스와 격리되지 않은 인스턴스, 1.26.0까지의 게임용 스킨 팩, 자동으로 고를 수 없는 플레이어 프로필로 가는 월드는 예전처럼 파일을 다운로드해 추적 없이 가져옵니다.

모드는 `curseforge.com/<프로젝트 ID>`에 의존할 수 있으며, `levimc://install/curseforge.com/<id>?side=client` 링크는 런처에서 해당 프로젝트의 CurseForge 페이지를 엽니다.

## LeviMC 패키지 및 LeviLamina <Badge platform="windows" />

LeviLauncher에는 [lip](https://github.com/LiteLDev/lip)과 호환되는 패키지 관리자가 내장되어 있어 lip이나 .NET 런타임을 따로 설치할 필요가 없습니다. lip 방식에 따라 각 버전은 패키지를 `.lip/state.json`에 기록하고, 패키지 정보는 `lip.toml`에서 읽습니다(`tooth.json`만 있는 이전 패키지도 계속 사용할 수 있습니다). 이전 런처로 LeviLamina나 LIP 패키지를 설치한 버전(`tooth_lock.json`)은 처음 패키지 작업을 할 때 자동으로 마이그레이션됩니다. **미러 소스 사용**을 켜면 GitHub에서 패키지를 다운로드할 때 [설정](./settings-personalization)의 **GitHub 프록시**를 거칩니다. 끄면 GitHub에 직접 연결합니다(시스템 프록시가 설정되어 있으면 이를 거칩니다). 런처에 저장한 GitHub 프록시(설정에서 또는 `LeviLauncher.exe config set github-proxy <URL>`로)는 두 경우 모두 적용되며, 런처는 lip 자체의 `config.toml`을 읽지 않습니다. 다운로드한 패키지는 런처의 `Cache\Packages` 폴더에 캐시되며 **캐시 지우기**로 비울 수 있습니다.

lip v0.40부터 `lip.toml`과 `.lip/state.json`의 각 엔트리는 실행 위치를 `side`(`server` 또는 `client`)와 `platform`(`win-x64` 같은 .NET 런타임 식별자)으로 나타냅니다. lip v0.39 이하에서는 이를 `platform`과 `runtime`이라고 불렀습니다. lip v0.39 이하나 이전 런처가 예전 키로 기록한 `.lip/state.json`은 다음 패키지 작업 전에 자동으로 변환되어 `platform`은 `side`로, `runtime`은 `platform`으로 이름이 바뀝니다. 그래도 lip이 읽을 수 없는 파일은 필요한 변경 사항을 알려 주는 메시지와 함께 거부됩니다. 이 경우 `platform`을 `side`로, `runtime`을 `platform`으로 바꾸거나 해당 버전의 패키지를 다시 설치하세요.

이 통합 기능은 패키지나 로더 중심으로 작업하려는 고급 사용자에게 적합합니다.

권장 사항:

- 안정적인 정식판(Release) 버전부터 시작하기
- 위험도가 높은 요소를 한 번에 여러 개 바꾸지 않기
- "마지막으로 성공적으로 작동한" 버전 조합 기록해 두기

클라이언트 버전에 LeviLamina를 추가하려면 [Play with mods](https://levimc.org/tutorials/play/install-mods/?platform=windows)(영어) 튜토리얼을 따라 하세요.

### LeviMC 페이지

**리소스 허브** 카드의 **LeviMC**로 여는 **LeviMC** 페이지에는 [levimc.org](https://levimc.org/mods/)의 모드 중 Windows x64 클라이언트용 빌드(`side = "client"`, `platform = "win-x64"`인 엔트리)가 있는 모드가 표시됩니다. 이름, ID, 작성자, 태그, 설명으로 검색하고, 관련도, 인기, 업데이트됨, 최신순(첫 릴리스)으로 정렬할 수 있습니다. 또한 게임 버전, LeviLamina 버전, 태그(Modrinth의 모드 카테고리인 라이브러리나 경제 같은 추천 태그가 먼저 표시되며, 특정 태그를 제외할 수도 있음), 라이선스(허용적 같은 분류 또는 SPDX ID), 의존성, 작성자(모드 페이지의 **…의 다른 모드**)로 필터링할 수 있습니다. 모드를 설치할 때는 `client` 변형을 우선 선택하고, 없으면 기본 변형을, 그것도 없으면 클라이언트용 빌드가 있는 첫 번째 다른 변형을 선택합니다. 모드 페이지에서 다른 변형을 직접 고를 수도 있습니다. levimc.org 모드 페이지의 **Install with LeviLauncher** 버튼은 `levimc://install/<mod id>[?version=<version>][&variant=<variant>]&side=client` 링크입니다. 실행 중인(또는 새로 실행한) 런처에서 해당 모드를 열고 그 버전과 변형을 설치할 준비를 합니다. 인스턴스를 고르고 확인하기 전에는 아무것도 설치되지 않으며, 목록에는 모드가 지원하는 게임 버전의 인스턴스만 표시됩니다(없으면 모두 표시). 그 버전에 다른 게임 버전이 필요하면 런처가 새 인스턴스를 만들도록 제안합니다. 카탈로그에 없는 모드, SemVer가 아닌 버전, 다른 작업을 가리키는 링크는 거부됩니다.

각 모드에는 다운로드 수, 인기 수치(스타와 다운로드 수로 levimc.org와 같은 방식으로 계산), 마지막 업데이트 후 지난 시간이 표시됩니다. CurseForge 모드는 같은 카드의 **CurseForge**로 여는 별도 페이지에 있으며 이 목록과 섞이지 않습니다.

## 네이티브 모드 <Badge platform="android" />

네이티브 모드는 게임 프로세스 안에서 네이티브 코드를 실행합니다. 신뢰할 수 있는 출처의 모드만 설치하고, 먼저 격리된 버전에서 테스트하세요.

직접 만들려면 [Your first mod](https://levimc.org/tutorials/develop/first-mod/?platform=android)(영어) 튜토리얼을 따라 하세요.

## 모드를 추가한 후 오류가 발생하면

- 가장 최근에 추가한 모드를 먼저 비활성화합니다.
- 마지막으로 정상 작동했던 상태와 비교합니다.
- 추가 테스트를 하기 전에 중요한 월드를 다른 곳으로 옮기거나 백업합니다.
- 이어서 [업데이트 및 문제 해결](./update-troubleshooting)을 참고합니다.
