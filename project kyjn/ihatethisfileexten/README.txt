ihatethisfileexten (Chrome Extension - Manifest V3)
====================================================

웹페이지의 .webp, .avif 등 불편한 확장자의 이미지를 우클릭 한 번으로
원하는 포맷(PNG 또는 JPG)으로 변환하여 저장하는 Chrome 확장 프로그램입니다.

주요 기능
---------
1. 이미지 우클릭 → ihatethisfileexten → PNG로 저장
   - 투명 배경(알파 채널)을 그대로 유지하여 저장합니다.
2. 이미지 우클릭 → ihatethisfileexten → JPG로 저장
   - 투명 배경을 흰색(#FFFFFF)으로 채운 뒤 JPG(품질 0.92)로 저장합니다.
3. 안전한 파일명 처리
   - 쿼리 스트링/해시 제거, URL 디코딩, 기존 확장자(.webp/.avif 등) 교체
   - 파일명이 없는 경우 기본값 image.png / image.jpg 로 저장

설치 방법 (Chrome)
------------------
1. ihatethisfileexten.zip 파일의 압축을 원하는 폴더에 풉니다.
2. Chrome 주소창에 chrome://extensions 를 입력해 이동합니다.
3. 오른쪽 상단의 [개발자 모드] 스위치를 켭니다.
4. 왼쪽 상단의 [압축해제된 확장 프로그램을 로드합니다] 버튼을 클릭합니다.
5. manifest.json 파일이 들어 있는 압축 해제 폴더를 선택합니다.
6. 아무 웹페이지의 이미지 위에서 우클릭 → ihatethisfileexten 메뉴로 사용하세요.

참고
----
- Chrome 116 이상을 권장합니다 (Manifest V3 Offscreen API 사용).
- 일부 사이트의 보안 정책(CORS 등)이나 특수한 blob 이미지는 변환이 제한될 수 있습니다.
