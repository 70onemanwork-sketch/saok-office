# 사옥 설치 — 설치.bat 이 부름. 이미 깔린 것은 건너뜀. 로그인·결제는 어사이드가 「사옥 설치해」 지침(saok-install)으로 이어서 함
$ErrorActionPreference = 'Continue'
$Root = Split-Path -Parent $PSScriptRoot          # 받은 폴더 (그 안에 사옥\ · 설치\)
$App  = Join-Path $Root '사옥'
$Ok = @()
function Say($t){ Write-Host ''; Write-Host "▶ $t" -ForegroundColor Cyan }
function Mark($name, $good, $note=''){ $script:Ok += [pscustomobject]@{이름=$name; 결과=$(if($good){'✅'}else{'❌'}); 메모=$note} }
function Has($cmd){ [bool](Get-Command $cmd -ErrorAction SilentlyContinue) }
function WingetGet($id){ if(Has winget){ winget install --id $id -e --silent --accept-package-agreements --accept-source-agreements | Out-Null } }

Write-Host '=== 사옥 설치를 시작합니다 ===' -ForegroundColor Green
Write-Host '이 컴퓨터에 사옥·어사이드·클로드·테일스케일을 깔고, 어사이드가 슬랙 연결까지 이어서 합니다.'

# 1) 파이썬 + 부품
Say '파이썬 확인'
if(-not (Has python)){ WingetGet 'Python.Python.3.12'; $env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User') }
$py = (Get-Command python -ErrorAction SilentlyContinue).Source
if($py){ & $py -m pip install --quiet --upgrade slack_sdk Pillow imageio-ffmpeg; Mark '파이썬·부품' $true } else { Mark '파이썬·부품' $false '파이썬을 깔지 못했어요' }

# 2) 사옥 번호 (8770부터 빈 번호)
Say '사옥 번호 정하기'
# 허락 파일(켜고 끄기) 읽기 주소 — 회장님 깃허브 secret gist. graceDays = 인터넷 끊겨도 봐주는 날
$AllowUrl = 'https://gist.githubusercontent.com/70onemanwork-sketch/3c49b83787baf2c4b660191960086016/raw/%ED%97%88%EB%9D%BD.json'
$GraceDays = 1
$cfgPath = Join-Path $App '사옥설정.json'
$port = 8770
if(Test-Path $cfgPath){ try{ $port = [int]((Get-Content $cfgPath -Raw -Encoding UTF8 | ConvertFrom-Json).port) }catch{} }
else {
  while(Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue){ $port++ }
}
$cfgObj = [ordered]@{ port = $port; allowUrl = $AllowUrl; graceDays = $GraceDays }
[IO.File]::WriteAllText($cfgPath, ($cfgObj | ConvertTo-Json), (New-Object Text.UTF8Encoding $false))
Mark '사옥 번호' $true "$port"

# 3) 사옥 켜기 · 컴퓨터 켜면 자동으로
Say '사옥 켜기'
$pyw = if($py){ Join-Path (Split-Path $py) 'pythonw.exe' } else { 'pythonw.exe' }
$on = Join-Path $App '사옥_켜기.bat'
[IO.File]::WriteAllText($on, "@echo off`r`ncd /d `"%~dp0`"`r`nstart `"`" `"$pyw`" `"%~dp0사옥서버.py`" --no-browser`r`n", (New-Object Text.UTF8Encoding $false))
$startup = [Environment]::GetFolderPath('Startup')
$ws = New-Object -ComObject WScript.Shell
$lnk = $ws.CreateShortcut((Join-Path $startup '사옥.lnk')); $lnk.TargetPath = $pyw; $lnk.Arguments = "`"$(Join-Path $App '사옥서버.py')`" --no-browser"; $lnk.WorkingDirectory = $App; $lnk.Save()
[IO.File]::WriteAllText((Join-Path ([Environment]::GetFolderPath('Desktop')) '사옥.url'), "[InternetShortcut]`r`nURL=http://127.0.0.1:$port/`r`n")
$up = $false
try{ $up = (Invoke-RestMethod "http://127.0.0.1:$port/api/ping" -TimeoutSec 3).ok }catch{}
if(-not $up){ Start-Process -FilePath $pyw -ArgumentList "`"$(Join-Path $App '사옥서버.py')`" --no-browser" -WorkingDirectory $App -WindowStyle Hidden; Start-Sleep 6
  try{ $up = (Invoke-RestMethod "http://127.0.0.1:$port/api/ping" -TimeoutSec 5).ok }catch{} }
Mark '사옥 켜짐' $up "http://127.0.0.1:$port/"
[IO.File]::WriteAllText((Join-Path $env:USERPROFILE '사옥설치정보.json'), (@{folder=$App; port=$port} | ConvertTo-Json), (New-Object Text.UTF8Encoding $false))

# 4) 클로드 (있으면 건너뜀)
Say '클로드 확인'
$claude = @("$env:LOCALAPPDATA\AnthropicClaude\claude.exe", "$env:LOCALAPPDATA\Programs\Claude\Claude.exe") | Where-Object { Test-Path $_ }
if(-not $claude){ WingetGet 'Anthropic.Claude'; $claude = @("$env:LOCALAPPDATA\AnthropicClaude\claude.exe", "$env:LOCALAPPDATA\Programs\Claude\Claude.exe") | Where-Object { Test-Path $_ } }
Mark '클로드' ([bool]$claude) $(if($claude){''}else{'깔지 못했어요 (claude.ai/download)'})

# 5) 테일스케일 (있으면 건너뜀 · 로그인은 어사이드가)
Say '테일스케일 확인'
$ts = 'C:\Program Files\Tailscale\tailscale.exe'
if(-not (Test-Path $ts)){ WingetGet 'Tailscale.Tailscale' }
Mark '테일스케일 설치' (Test-Path $ts)

# 6) 어사이드 (있으면 건너뜀)
Say '어사이드 확인'
$aside = 'C:\Program Files\Aside\Application\Aside.exe'
if(-not (Test-Path $aside)){
  try{
    $page = (Invoke-WebRequest 'https://aside.com/download?os=win' -UseBasicParsing -TimeoutSec 30).Content
    $url = ([regex]::Matches($page, 'https://releases\.aside\.com/[^"''\s\\)]+win-x64\.exe') | Select-Object -First 1).Value
    if($url){ $exe = Join-Path $env:TEMP 'AsideInstaller.exe'; Invoke-WebRequest $url -OutFile $exe -UseBasicParsing; Start-Process $exe -Wait }
  }catch{ Write-Host "어사이드 받기 오류: $_" }
}
Mark '어사이드 설치' (Test-Path $aside) $(if(Test-Path $aside){''}else{'aside.com/download 에서 받아 주세요'})

# 7) 어사이드에 「사옥 설치」 지침 넣기 (로그인된 사용자 폴더마다)
Say '어사이드에 사옥 설치 지침 넣기'
$src = Join-Path $PSScriptRoot '어사이드지침\saok-install'
$users = Get-ChildItem (Join-Path $env:USERPROFILE '.aside\u') -Directory -ErrorAction SilentlyContinue
foreach($u in $users){ $d = Join-Path $u.FullName 'skills\user\saok-install'; New-Item -ItemType Directory -Force $d | Out-Null; Copy-Item (Join-Path $src '*') $d -Force }
Mark '어사이드 지침' ([bool]$users) $(if($users){''}else{'어사이드에 로그인한 뒤 설치.bat 을 한 번 더 눌러 주세요'})

# 끝 — 결과표 + 어사이드 열기
Write-Host ''; Write-Host '=== 결과 ===' -ForegroundColor Green
$Ok | Format-Table -AutoSize
if(Test-Path $aside){ Start-Process $aside }
Write-Host ''
Write-Host '이제 어사이드 창에 이렇게 한 마디만 쳐 주세요:  사옥 설치해' -ForegroundColor Yellow
Write-Host '(슬랙·어사이드 봇·채팅방·테일스케일은 어사이드가 이어서 합니다. 결제 버튼과 인증번호만 직접 눌러 주세요.)'
