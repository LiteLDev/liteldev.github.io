# LeviLauncher 설치

LeviLauncher는 Windows 버전과 Android 버전이 있으며, macOS 버전은 베타 단계입니다. 사용 중인 기기에 맞는 탭이 자동으로 선택됩니다.

## 필요한 것

=== "Windows"

    - Windows 10 또는 11.
    - Microsoft Store에서 받은 정품 Minecraft Bedrock Edition(GDK / UWP).

=== "Android"

    - ARM64 기기의 Android 9.0 이상.
    - 해당 기기에서 Google Play로 구매하고 설치한 Minecraft Bedrock Edition 1.21.80 이상.

=== "macOS"

    - Apple 실리콘 Mac의 macOS 15 이상과 Rosetta 2. LeviLauncher 자체는 macOS 14.6에서도 열리지만, 게임을 실행하려고 설치하는 Wine 런타임에는 macOS 15와 Rosetta 2가 필요합니다.
    - 정품 Minecraft Bedrock Edition. LeviLauncher는 Windows(GDK) 버전 게임을 Wine으로 실행합니다.

::: info iOS
LeviLauncher의 iOS 버전은 없으며, 지원할 계획도 없습니다.
:::

## 설치

=== "Windows"

    1. [LeviLauncher 최신 릴리스](https://github.com/LiteLDev/LeviLauncher/releases/latest)에서 `LeviLauncher-amd64-installer.exe`를 다운로드합니다.
    2. 파일을 실행하고 설치 마법사를 완료합니다. 기본 설치 경로가 `Program Files`이므로 관리자 권한을 요청합니다. WebView2 등 구성 요소 설치 안내가 나오면 그대로 진행하세요.

    릴리스에는 파일이 두 개 더 있지만, 보통은 필요하지 않습니다:

    | 파일 | 설명 |
    | --- | --- |
    | `LeviLauncher.exe` | 포터블 버전: 경로에 영문자만 포함된 새 폴더에 단독으로 넣고 실행합니다. |
    | `LeviLauncher.zip` | 런처가 자체 업데이트할 때 다운로드하는 패키지. |

=== "Android"

    1. 기기에서 [Android용 LeviLauncher 최신 릴리스](https://github.com/LiteLDev/LeviLauncher-Android/releases/latest)를 열고 이름이 `-release.apk`로 끝나는 파일을 다운로드합니다.
    2. 다운로드한 파일을 엽니다. Android에서 브라우저의 앱 설치가 차단되었다고 안내하면 **설정**을 눌러 **이 출처 허용**을 켠 다음, 돌아가서 **설치**를 누릅니다.

=== "macOS"

    macOS 버전은 베타 단계이므로 최신 안정 버전이 아닌 **Pre-release**로 표시된 릴리스에서 제공됩니다.

    1. [LeviLauncher 릴리스 목록](https://github.com/LiteLDev/LeviLauncher/releases)에서 `LeviLauncher-macos-arm64-installer.dmg`가 포함된 가장 최신 릴리스를 찾습니다.
    2. 파일을 다운로드해 열고 **LeviLauncher**를 **응용 프로그램**으로 드래그합니다.
    3. LeviLauncher를 실행하고 요청이 오면 Wine을 설정합니다. 처음 설치할 때나 **설정 → Wine**에서 **Install MetalSharp Wine**을 선택하세요. Mac에 아직 Rosetta가 없으면 런처가 먼저 **Install Rosetta**를 제안합니다. 이미 Sikarugir 런타임을 쓰는 Mac은 계속 작동하며, **Upgrade to MetalSharp Wine**으로 새 런타임으로 옮길 수 있습니다(런처의 Wine 관련 문구는 영어로 표시됩니다).

    게임, LeviLamina, 모드는 Wine으로 실행됩니다. LeviLamina와 함께 게임 버전을 설치할 때 **LeviWineBridge 함께 설치** 스위치(**권장**)를 켜면 LeviWineBridge도 설치됩니다. 이는 macOS에서 Minecraft를 개선합니다(런처 내 Xbox 로그인, 입력 및 Cmd 단축키 수정, 네이티브 터미널 콘솔, CJK 대체 글꼴). 나중에 **인스턴스 설정 → 로더**에서 설치, 활성화 또는 업데이트할 수도 있습니다. 게임이 Xbox 로그인을 요청하면 LeviLauncher가 **Minecraft sign-in**과 Microsoft 로그인 코드를 표시합니다. 브라우저에서 열리는 Microsoft 확인 페이지에서 계정을 확인하세요.

    UWP 인스턴스는 Windows 전용입니다.

## 동작 확인

LeviLauncher를 실행합니다. 창이 열리며, 처음 실행할 때는 초기 설정(Windows, macOS)이나 라이선스 계약(Android) 화면이 나타납니다.

## 업데이트

=== "Windows"

    LeviLauncher는 시작할 때 새 버전을 확인하여 설치를 제안하며, 그 자리에서 바로 업데이트합니다. 직접 확인하려면 **설정**에서 **업데이트 확인**을 누르거나 `LeviLauncher.exe self-update`를 실행합니다.

=== "Android"

    LeviLauncher는 새 버전이 있으면 알림을 띄우고, APK를 다운로드해 Android 설치 화면을 엽니다. 네트워크에서 GitHub에 접속할 수 없다면 릴리스에서 새 APK를 직접 다운로드해 덮어 설치하세요.

=== "macOS"

    LeviLauncher는 시작할 때 새 버전을 확인하여 설치를 제안합니다. 릴리스의 디스크 이미지를 다운로드해 Finder에서 열어 주므로, LeviLauncher를 종료하고 새 앱을 **응용 프로그램**으로 드래그하면 업데이트가 끝납니다.

## 베타 및 이전 버전

모든 버전의 파일과 변경 사항은 릴리스 페이지에서 확인할 수 있습니다:

- Windows 및 macOS: [LiteLDev/LeviLauncher 릴리스](https://github.com/LiteLDev/LeviLauncher/releases)
- Android: [LiteLDev/LeviLauncher-Android 릴리스](https://github.com/LiteLDev/LeviLauncher-Android/releases)

**베타**는 릴리스 페이지에서 **Pre-release**로 표시된 릴리스입니다(예: `v1.2.0-beta.1`). 다음 버전에 들어갈 기능을 완성 전에 미리 담고 있어 문제가 발생할 수 있습니다. 사용해 보려면 위와 같은 방법으로 해당 릴리스에서 파일을 다운로드하세요. Windows에서는 설치된 LeviLauncher에서 바로 베타를 받아볼 수도 있습니다. **설정**에서 **베타 업데이트 수신**을 켜면 새 베타가 나올 때마다 업데이트를 제안합니다. 안정 버전만 쓰려면 이 옵션을 끄세요.

## 다음 단계

=== "Windows"

    - [Play with mods on Windows](https://levimc.org/tutorials/play/play-with-mods/)(영어): 방금 설치한 LeviLauncher에서 모드를 적용해 첫 게임을 실행하기까지.
    - [버전 관리](/ko-KR/guide/version-management?platform=windows)

=== "Android"

    - [Play with mods on Android](https://levimc.org/tutorials/play/play-with-mods-android/)(영어): 방금 설치한 LeviLauncher에서 모드를 적용해 첫 게임을 실행하기까지.
    - [버전 관리](/ko-KR/guide/version-management?platform=android)

=== "macOS"

    - [버전 관리](/ko-KR/guide/version-management)
    - [업데이트 및 문제 해결](/ko-KR/guide/update-troubleshooting)
