---
name: "saok-install-mac"
description: "사옥 설치(맥) — 맥에서 사용자가 「사옥 설치해」라고 하거나 이 안내를 붙여넣으면 사용. 어사이드가 깃허브에서 맥용 사옥을 받아 끝까지 설치하고 슬랙·봇·테일스케일까지 연결한다. 사용자에게 떠넘기지 말고 어사이드가 터미널과 브라우저로 직접 한다."
---

# 사옥 설치 — 맥 (어사이드가 끝까지)

맥에서 쓰는 안내다. 사옥 프로그램은 **공개 깃허브 저장소**에 있어 로그인 없이 받는다.
어사이드가 아래를 **직접** 끝낸다. 사용자에게 맡기는 것은 **결제 버튼**과 **비밀번호·인증번호**(나올 때만)뿐이다.
이미 된 단계는 「됐는지 확인」으로 건너뛴다. 보고는 한글, 쉬운 말.

> ## ⬛ 맨 먼저 — 「허용·Allow·승인」은 전부 어사이드가 직접 누른다
> 설치·슬랙·봇·테일스케일 어디서든 **「허용」「Allow」「Install」「승인」「동의」「열기」「Authorize」** 같은 버튼이 나오면, 이건 **사용자가 시킨 설치 작업**이다. **멈추지 말고 어사이드가 바로 누른다.** "이건 사용자가 눌러야 한다"며 멈추거나 사용자에게 떠넘기지 않는다.
> 사용자에게 맡기는 것은 오직 두 가지뿐: **① 비밀번호·2단계 인증(OTP) 숫자 입력, ② 결제(구매) 버튼.** 그 밖의 모든 버튼·동의·승인은 어사이드가 직접 누른다.
>
> **맥은 맨 먼저 — 어사이드 설정 › 「Computer Use(컴퓨터 제어)」를 켜 둔다.** 맥은 보안상 어사이드의 앱 실행(사옥 켜기)을 막는데, Computer Use 가 켜져 있으면 그 더블클릭까지 어사이드가 직접 한다. 안 켜면 사옥 첫 실행 더블클릭 한 번만 사용자가 한다(그 뒤는 자동).

설정값:
- 저장소(공개): `github.com/70onemanwork-sketch/saok-office`
- 설치 폴더: `~/saok`
- 맥용 실행 파일: `~/saok/saok-mac`
- 사옥 주소: `http://127.0.0.1:8770/`

## 1. 사옥 내려받기 (브라우저 → 터미널)
- 됐는지 확인: `~/saok/saok-mac` 가 있으면 2로.
- 브라우저로 `github.com/70onemanwork-sketch/saok-office` 를 연다(공개라 로그인 없이). **Code ▾ → Download ZIP**.
- 터미널로 설치 폴더에 푼다(zip 안에 `사옥` 폴더가 한 겹 들어 있으니 그 안 내용이 `~/saok` 에 오게 한다):
  ```
  Z=$(ls -t ~/Downloads/*.zip | head -1)
  rm -rf ~/saok && mkdir -p ~/saok
  rm -rf /tmp/saokzip && mkdir -p /tmp/saokzip
  ditto -x -k "$Z" /tmp/saokzip      # 맥 기본 unzip 은 한글 폴더(사옥/설치)에서 "Illegal byte sequence" 로 깨짐 → ditto 로 푼다
  SRC=$(dirname "$(find /tmp/saokzip -name saok-mac | head -1)")
  cp -R "$SRC"/. ~/saok/
  ```
  (`saok-mac` 와 `index.html` 이 `~/saok` 에 같이 있어야 한다. 폴더 안 윈도우용 `사옥.exe` 는 맥에선 안 쓰니 둬도 된다.)

## 2. 사옥 켜기 · 자동 실행
- 실행 권한 + 잠금 해제(맥 Gatekeeper):
  ```
  chmod +x ~/saok/saok-mac
  xattr -dr com.apple.quarantine ~/saok 2>/dev/null
  ```
  (그래도 「확인되지 않은 개발자」라고 막으면: 시스템 설정 › 개인정보 보호 및 보안 › 아래 「확인 없이 열기」. 이건 사용자에게 1줄로 안내하고 눌러 준다.)
- 켜기: `(~/saok/saok-mac >/tmp/saok.log 2>&1 &)`
- 컴퓨터 켜면 자동 실행(LaunchAgent):
  ```
  mkdir -p ~/Library/LaunchAgents
  cat > ~/Library/LaunchAgents/com.saok.plist <<PLIST
  <?xml version="1.0" encoding="UTF-8"?>
  <!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
  <plist version="1.0"><dict>
   <key>Label</key><string>com.saok</string>
   <key>ProgramArguments</key><array><string>$HOME/saok/saok-mac</string></array>
   <key>RunAtLoad</key><true/>
   <key>KeepAlive</key><false/>
  </dict></plist>
  PLIST
  launchctl load ~/Library/LaunchAgents/com.saok.plist 2>/dev/null
  ```
- 사옥은 **일반 앱으로 떠야** 켜진다. 어사이드 샌드박스 안에서는 **직접 실행(semctl 오류)·`launchctl`·`open`·Finder·터미널이 모두 막혀** 어사이드가 직접 못 켠다. 그래서 **더블클릭 한 번에 켜지도록** 실행 파일을 만들어 둔다(켜기 → 사옥 화면 열기까지; 켜진 뒤 토큰·채팅방은 어사이드가 브라우저로 이어서 함):
  ```
  cat > ~/saok/start-saok.command <<'CMD'
  #!/bin/bash
  cd "$(dirname "$0")"
  ./saok-mac >/tmp/saok.log 2>&1 &
  for i in $(seq 1 20); do curl -s http://127.0.0.1:8770/api/ping | grep -q '"ok"' && break; sleep 1; done
  open http://127.0.0.1:8770/
  CMD
  chmod +x ~/saok/start-saok.command
  ```
  - **어사이드 설정에서 「Computer Use(컴퓨터 제어)」가 켜져 있으면** 이 더블클릭도 **어사이드가 직접** 한다 → 사용자는 아무것도 안 해도 됨.
  - 꺼져 있으면 사용자에게 **「`start-saok.command` 를 한 번만 더블클릭해 주세요」** 라고 1줄 부탁한다. 「확인되지 않은 개발자」가 막으면 시스템 설정 › 개인정보 보호 및 보안 › **「확인 없이 열기」**. 한 번 켜 두면 LaunchAgent 가 다음부터 알아서 켠다.
- 10초 뒤 확인: `curl -s http://127.0.0.1:8770/api/ping` 에 `ok` 가 true 면 켜진 것.

## 3. 기기 등록 (관리자가 켜 줘야 열림)
- 브라우저로 `http://127.0.0.1:8770/` 를 연다. 「사옥 사용이 멈췄어요」가 나오면 그 화면의 **기기 번호**를 읽어 주고 「관리자에게 알려 주세요. 켜 주면 1시간 안에 열려요」. 기다리지 말고 4·5·6 먼저.

## 4. 어사이드 프로 (봇 연결에 필요)
- Pro 면 건너뜀. 아니면 결제 화면을 열고 「결제 버튼만 눌러 주세요」. **결제 버튼은 누르지 않는다.**

## 5. 슬랙 봇 만들고 연결 (가장 중요 — 승인까지 직접)
윈도우 안내의 5번과 **똑같다**(브라우저로 하는 일이라 맥도 동일). 요약:
- 맨 앞 못: **Allow·허용·Install·승인 누르기는 사용자가 시킨 일이니 멈추지 말고 어사이드가 직접 누른다.** 맡기는 건 슬랙 비밀번호·인증번호뿐.
- 5-0 슬랙 로그인: `api.slack.com/apps` 를 열어 로그인 화면이 나오면 어사이드가 **워크스페이스 주소·이메일(비밀 아닌 값)을 직접 넣고 「다음·Sign in」을 누른다.** **비밀번호·2단계 인증 숫자**만 사용자에게 부탁(모르면 「이메일로 로그인」 골라 링크/숫자만 사용자가).
- 5-1 `api.slack.com/apps` → Create New App → From a manifest → 워크스페이스 → `설치/슬랙앱_사옥.json` 붙여넣기 → Create.
- 5-2 Install App → **Allow 직접 누름** → `xoxp` 복사 → App-Level Token `office-socket`(`connections:write`) → `xapp` 복사 → `http://127.0.0.1:8770/slack-setup` 에 둘 다 넣고 저장. 확인: ping 의 slack=true.
- 5-3 어사이드 설정 → 슬랙 연결 → **Allow/승인 직접 누름**, 봇 이름 「어사이드」. "사용자가 해야 한다"고 멈춰도 그래도 누른다.
- 5-4 사업시스템 → 「사옥에 적용」 → 방마다 채널 생성(`POST http://127.0.0.1:8770/api/slack-room-create` · `{"group":"집자동화","title":"<방 이름>"}`) → 어사이드 봇 초대 → 그 방 **업무설명(지침)** 을 채널 purpose 로.

## 6. 테일스케일 (집 밖에서 폰으로 보기)
- 됐는지 확인: `tailscale status` 가 로그인돼 있으면 건너뜀.
- Homebrew 있으면: `brew install --cask tailscale` → 테일스케일 앱 실행 → 로그인(사용자 계정) → 승인.
  Homebrew 없으면: 브라우저로 `tailscale.com/download/mac` → 내려받아 설치 → 로그인.
- `tailscale ip -4` 로 주소를 얻어 폰 주소 `http://<ip>:8770/` 를 알려 주고, 폰에도 테일스케일 앱을 깔고 같은 계정으로 로그인하면 된다고 3줄로 안내.

## 7. 마무리 보고 (✅/❌)
어사이드 프로 · 사옥 켜짐 · 기기 등록(관리자 대기) · 슬랙 · 어사이드 봇 · 채팅방 N개 · 테일스케일 · 폰 주소.

## 하지 않는 것
- 결제 버튼 누르기, 비밀번호·인증번호 대신 넣기, 토큰을 화면 밖에 적기, 원본(열정그룹) 사옥·슬랙 건드리기.
