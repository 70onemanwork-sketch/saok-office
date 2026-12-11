---
name: "saok-install"
description: "사옥 설치 — 사용자가 「사옥 설치해」「사옥 설치」라고 하거나 이 안내를 붙여넣으면 사용. 어사이드가 깃허브에서 사옥(exe)을 받아 끝까지 설치하고 슬랙·봇·테일스케일까지 연결한다. 사용자에게 떠넘기지 말고 어사이드가 PowerShell과 브라우저로 직접 한다."
---

# 사옥 설치 (어사이드가 끝까지)

사용자는 어사이드에 로그인돼 있고, 관리자(회장님)가 **비공개 깃허브 저장소**에 사용자를 초대해 두었다.
어사이드가 아래를 **직접** 끝낸다. 사용자에게 부탁하는 것은 **결제 버튼**과 **비밀번호·인증번호**(나올 때만)뿐이다.
이미 된 단계는 「됐는지 확인」으로 건너뛴다. 보고는 한글, 쉬운 말.

설정값(관리자가 채워 줌):
- 저장소: `github.com/70onemanwork-sketch/saok-office`  (예: github.com/70onemanwork-sketch/saok-office)
- 설치 폴더: `%LOCALAPPDATA%\사옥`
- 사옥 주소: `http://127.0.0.1:8770/`

## 1. 사옥 내려받기 (브라우저 → PowerShell)
- 됐는지 확인: `%LOCALAPPDATA%\사옥\사옥.exe` 가 있으면 2로.
- 브라우저로 `github.com/70onemanwork-sketch/saok-office` 를 연다(사용자가 로그인돼 있어 비공개도 열림). **Code ▾ → Download ZIP** 를 눌러 받는다.
- 받은 zip 을 PowerShell 로 설치 폴더에 푼다:
  `$z = (Get-ChildItem "$env:USERPROFILE\Downloads\*.zip" | Sort-Object LastWriteTime | Select-Object -Last 1).FullName`
  `Expand-Archive $z "$env:LOCALAPPDATA\사옥" -Force`
  (zip 안에 폴더가 한 겹 더 있으면 그 안의 `사옥` 폴더 내용이 `%LOCALAPPDATA%\사옥` 에 오도록 옮긴다. `사옥.exe` 와 `index.html` 이 같은 폴더에 있어야 한다.)

## 2. 사옥 켜기 · 자동 실행 · 바로가기
- 켜기(검은 창 없이): `Start-Process "$env:LOCALAPPDATA\사옥\사옥.exe"`
- 컴퓨터 켜면 자동 실행: 시작프로그램에 바로가기 추가 —
  `$s=(New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path ([Environment]::GetFolderPath('Startup')) '사옥.lnk')); $s.TargetPath="$env:LOCALAPPDATA\사옥\사옥.exe"; $s.Save()`
- 바탕화면 바로가기(사옥 주소):
  `Set-Content "$([Environment]::GetFolderPath('Desktop'))\사옥.url" "[InternetShortcut]`nURL=http://127.0.0.1:8770/" -Encoding UTF8`
- 10초 뒤 확인: `Invoke-RestMethod http://127.0.0.1:8770/api/ping` 가 `ok=true` 면 켜진 것.

## 3. 기기 등록 (관리자가 켜 줘야 열림)
- 브라우저로 `http://127.0.0.1:8770/` 를 연다. 「사옥 사용이 멈췄어요」가 나오면 그 화면의 **기기 번호**를 사용자에게 읽어 주고 「이 번호를 관리자에게 알려 주세요. 관리자가 켜 주면 1시간 안에 열려요」라고 안내한다.
- 관리자가 켜 줄 때까지 **기다리지 말고** 4·5·6을 먼저 끝낸다.

## 4. 어사이드 프로 (봇 연결에 필요)
- 됐는지 확인: 설정 › 요금제가 Pro 면 건너뜀.
- 아니면 「슬랙 봇 연결에는 어사이드 프로가 필요해요. 결제 화면을 열어 드릴게요 — 결제 버튼만 눌러 주세요」라 알리고 결제 화면을 연다. **결제 버튼은 누르지 않는다.** Pro 가 되면 다음으로.

## 5. 슬랙 연결 (사옥 ↔ 슬랙, 어사이드 봇)
- 됐는지 확인: `http://127.0.0.1:8770/api/ping` 의 `slack` 이 true 면 사옥 앱은 건너뜀.
- 사옥용 슬랙 앱: api.slack.com/apps → **Create New App → From a manifest** → 워크스페이스 고름 → 설치 폴더 `설치\슬랙앱_사옥.json` 내용을 붙여 넣어 만든다(이름 「사옥」) → **Install to Workspace → 허용**.
  - OAuth & Permissions › **User OAuth Token**(`xoxp-…`), Basic Information › App-Level Tokens › Generate(`office-socket`, `connections:write`) → `xapp-…`.
  - 두 토큰을 `http://127.0.0.1:8770/slack-setup` 에 넣고 저장(「연결 완료」 확인). 토큰은 그 화면에만 넣고 어디에도 적지 않는다.
- 어사이드 봇: 설정 › 채널 › 슬랙 연결을 어사이드 채널 안내대로 끝낸다(봇 이름 「어사이드」, 허용).
- 채널 만들기: 사옥 화면 › 설정 › 사업시스템 → **「사옥에 적용」**. 「사옥 세팅」 방으로 새 방 요청이 오면 방마다 채널 만들고(`POST http://127.0.0.1:8770/api/slack-room-create` · `{"group":"사옥","title":"<방 이름>"}`) 어사이드 봇을 초대, 업무설명을 그 방 지침으로.

## 6. 테일스케일 (집 밖에서 폰으로 보기)
- 됐는지 확인: `tailscale status` 가 로그인돼 있으면 건너뜀.
- 아니면 `winget install Tailscale.Tailscale --silent --accept-package-agreements --accept-source-agreements` → `tailscale up` → 열리는 로그인 화면에서 사용자 계정으로 로그인·승인.
- 폰 주소 `http://<tailscale ip>:8770/` 를 알려 주고, 폰엔 테일스케일 앱을 깔고 같은 계정으로 로그인하면 된다고 3줄로 안내.

## 7. 마무리 보고 (✅/❌)
어사이드 프로 · 사옥 켜짐 · 기기 등록(관리자 대기) · 슬랙 연결 · 어사이드 봇 · 채팅방 N개 · 테일스케일 · 폰 주소.

## 하지 않는 것
- 결제 버튼 누르기, 비밀번호·인증번호 대신 넣기, 토큰을 화면 밖에 적기, 원본(열정그룹) 사옥·슬랙에 들어가기.
