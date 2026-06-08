# school-docs

## 오늘의 감정일기

무드미터의 100가지 감정을 골라 오늘의 감정을 기록하는 웹앱입니다.
감정 선택 화면과 저장한 감정 화면이 탭으로 나뉘어 있습니다.

## 파일 설명

- `index.html`: 화면의 뼈대입니다. 제목, 로그인 버튼, 감정 카드, 기록 목록이 들어 있습니다.
- `styles.css`: 화면을 보기 좋게 꾸미는 파일입니다. 4가지 사분면 색깔도 여기에서 정합니다.
- `app.js`: 버튼을 눌렀을 때 일어나는 일을 담당합니다. Google 로그인, 감정 선택, Firebase 저장을 처리합니다.
- `firestore.rules`: 각 사용자가 자기 감정 기록만 읽고 저장하고 삭제할 수 있게 하는 Firebase 보안 규칙입니다.

## 화면 설명

- 감정 선택 탭: 감정 카드를 고르고 이유를 적어서 Firebase에 저장합니다.
- 저장한 감정 탭: 날짜를 선택해서 그날 저장한 감정을 확인하고, 필요 없는 기록을 삭제합니다.

## Firebase에서 켜야 하는 것

1. Firebase 콘솔에서 Authentication으로 들어갑니다.
2. Sign-in method에서 Google 로그인을 사용 설정합니다.
3. Firestore Database를 만듭니다.
4. Rules 탭에 `firestore.rules` 내용을 붙여넣고 게시합니다.

## 실행 방법

이 폴더에서 아래 명령어를 실행하면 웹앱을 볼 수 있습니다.

```bash
python -m http.server 3000
```

그 다음 브라우저에서 `http://localhost:3000`으로 들어가면 됩니다.
