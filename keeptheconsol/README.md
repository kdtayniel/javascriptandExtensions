# keep the consol

Chrome Manifest V3 extension for saving a JavaScript snippet, running it in the current page, and optionally running it after pages load.

## Install in Chrome

1. Open `chrome://extensions`.
2. Turn on **Developer mode**.
3. Choose **Load unpacked** and select this project folder.
(if needed) 4. Pin **keep the consol** from the Extensions menu.

Open the extension icon, enter JavaScript, then choose **지금 실행**. The code is saved automatically when you run it. **코드 저장** saves it without running. Enable **사이트 이동 시 자동 실행** to run the saved snippet after each HTTP or HTTPS page finishes loading.

Enable **모든 사이트에서 CSP 제거** only when needed. It removes the `Content-Security-Policy` response header from top-level HTTP and HTTPS pages, which weakens the security protections those sites set. Reload already-open pages after changing this setting. Meta-tag CSP policies are not removed.

The extension needs access to websites to execute code there. Chrome blocks extensions from injecting into internal browser pages such as `chrome://extensions` and the Chrome Web Store.


# keep the consol

JavaScript 스니펫을 저장하고, 현재 페이지에서 실행하며, 필요에 따라 페이지 로드 완료 후 자동으로 실행할 수 있게 해주는 Chrome Manifest V3 확장 프로그램입니다.

## Chrome에 설치하기

1. `chrome://extensions` 페이지를 엽니다.
2. **개발자 모드(Developer mode)**를 켭니다.
3. **압축해제된 확장 프로그램 로드(Load unpacked)**를 클릭하고, 이 프로젝트 폴더를 선택합니다.
(필요하다면) 4. 확장 프로그램 메뉴에서 **keep the consol**을 고정(Pin)합니다.

확장 프로그램 아이콘을 클릭하여 JavaScript 코드를 입력한 후, **지금 실행**을 선택하세요. 코드를 실행하면 자동으로 저장됩니다. **코드 저장**을 누르면 실행하지 않고 저장만 할 수 있습니다. **사이트 이동 시 자동 실행**을 활성화하면, HTTP 또는 HTTPS 페이지가 로드될 때마다 저장된 스니펫이 자동으로 실행됩니다.

**모든 사이트에서 CSP 제거** 옵션은 필요한 경우에만 활성화하세요. 이 옵션은 최상위(top-level) HTTP 및 HTTPS 페이지에서 `Content-Security-Policy` 응답 헤더를 제거하는데, 이는 해당 사이트가 설정한 보안 보호 조치를 약화시킵니다. 이 설정을 변경한 후에는 이미 열려 있는 페이지를 새로고침해야 합니다. (참고: 메타 태그(meta-tag) 방식의 CSP 정책은 제거되지 않습니다.)

이 확장 프로그램이 웹사이트에서 코드를 실행하려면 해당 사이트에 접근할 수 있는 권한이 필요합니다. Chrome은 `chrome://extensions`나 Chrome 웹 스토어와 같은 브라우저 내부 페이지에 확장 프로그램이 코드를 삽입하는 것을 차단합니다.