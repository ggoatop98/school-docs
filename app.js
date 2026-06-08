import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import {
  createUserWithEmailAndPassword,
  deleteUser,
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import {
  addDoc,
  collection,
  deleteDoc,
  getDocs,
  getFirestore,
  limit,
  query,
  serverTimestamp,
  where
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDBtcAf5RC4TgES8nO_RlAe1pch0nHOsOA",
  authDomain: "emotion-143d7.firebaseapp.com",
  projectId: "emotion-143d7",
  storageBucket: "emotion-143d7.firebasestorage.app",
  messagingSenderId: "691291688524",
  appId: "1:691291688524:web:7a0982ca106c289f8e6ee9",
  measurementId: "G-8V69FW4HPY"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const emotions = [
  { id: "furious", quadrant: "red", ko: "격노한", en: "Furious", definition: "화가 매우 커져서 참기 어려운 상태입니다.", meaning: "내가 중요하게 여기는 선이나 약속이 크게 침해되었다는 신호일 수 있습니다.", situation: "부당한 대우를 받았거나, 누군가 반복해서 나를 무시했다고 느낄 때 생길 수 있습니다." },
  { id: "enraged", quadrant: "red", ko: "분노한", en: "Enraged", definition: "강한 화가 몸과 생각을 빠르게 흔드는 감정입니다.", meaning: "지금 상황을 멈추거나 바꾸고 싶다는 마음이 강하게 올라온 것입니다.", situation: "억울한 말을 들었거나, 예상 밖의 공격을 받았을 때 느낄 수 있습니다." },
  { id: "panicked", quadrant: "red", ko: "공황스러운", en: "Panicked", definition: "위험하다고 느껴져 생각이 급하게 흩어지는 상태입니다.", meaning: "몸이 나를 보호하려고 매우 빠르게 반응하고 있다는 뜻입니다.", situation: "갑작스러운 사고, 시험 시간 부족, 큰 실수를 알아차린 순간에 생길 수 있습니다." },
  { id: "terrified", quadrant: "red", ko: "겁에 질린", en: "Terrified", definition: "매우 큰 두려움으로 몸이 굳거나 피하고 싶은 상태입니다.", meaning: "안전이 위협받는다고 마음이 판단했다는 신호입니다.", situation: "위험한 상황을 보거나, 무서운 소식을 듣거나, 혼자 감당하기 어렵다고 느낄 때 나타납니다." },
  { id: "hysterical", quadrant: "red", ko: "걷잡을 수 없는", en: "Hysterical", definition: "감정이 너무 커서 말과 행동을 조절하기 어려운 상태입니다.", meaning: "마음의 부담이 한계를 넘었다는 신호일 수 있습니다.", situation: "오랫동안 참아온 스트레스가 갑자기 터질 때 느낄 수 있습니다." },
  { id: "livid", quadrant: "red", ko: "노발대발한", en: "Livid", definition: "몸이 뜨거워질 만큼 강하게 화가 난 상태입니다.", meaning: "나의 자존감이나 권리가 크게 상했다고 느끼는 것입니다.", situation: "거짓말을 들키거나, 불공정한 결과를 받아들여야 할 때 생길 수 있습니다." },
  { id: "fuming", quadrant: "red", ko: "씩씩거리는", en: "Fuming", definition: "겉으로는 참고 있지만 속에서 화가 계속 끓는 상태입니다.", meaning: "아직 해결되지 않은 불만이 마음속에서 반복되고 있다는 뜻입니다.", situation: "바로 말하지 못한 억울함이나 불쾌한 일이 계속 떠오를 때 나타납니다." },
  { id: "anxious", quadrant: "red", ko: "불안한", en: "Anxious", definition: "앞으로 나쁜 일이 생길까 봐 마음이 긴장한 상태입니다.", meaning: "준비가 필요하거나 확신이 부족하다는 신호일 수 있습니다.", situation: "발표 전, 결과를 기다릴 때, 관계가 어색해졌다고 느낄 때 생길 수 있습니다." },
  { id: "frightened", quadrant: "red", ko: "놀라고 무서운", en: "Frightened", definition: "갑작스러운 자극 때문에 두려움이 올라온 상태입니다.", meaning: "몸과 마음이 조심하라고 알려주는 반응입니다.", situation: "큰 소리, 낯선 장소, 예상하지 못한 말이나 행동을 만났을 때 느낄 수 있습니다." },
  { id: "overwhelmed", quadrant: "red", ko: "압도된", en: "Overwhelmed", definition: "해야 할 일이나 감정이 너무 많아 감당하기 어려운 상태입니다.", meaning: "잠시 멈추고 일을 작게 나눌 필요가 있다는 신호입니다.", situation: "숙제, 업무, 인간관계 문제가 한꺼번에 몰릴 때 생길 수 있습니다." },
  { id: "angry", quadrant: "red", ko: "화난", en: "Angry", definition: "마음에 들지 않거나 부당하다고 느껴져 강하게 반응하는 감정입니다.", meaning: "내 기준, 필요, 경계가 중요하다는 것을 알려줍니다.", situation: "약속이 지켜지지 않거나, 무례한 말을 들었을 때 느낄 수 있습니다." },
  { id: "annoyed", quadrant: "red", ko: "짜증난", en: "Annoyed", definition: "작은 불편함이 쌓여 신경이 날카로워진 상태입니다.", meaning: "쉬거나 환경을 조정할 필요가 있다는 신호일 수 있습니다.", situation: "소음, 반복되는 방해, 사소한 실수가 계속될 때 생깁니다." },
  { id: "worried", quadrant: "red", ko: "걱정되는", en: "Worried", definition: "미래의 문제를 계속 생각하며 마음이 편하지 않은 상태입니다.", meaning: "중요한 일을 놓치지 않으려는 마음의 준비 과정입니다.", situation: "시험 결과, 가족 건강, 친구와의 오해가 걱정될 때 나타납니다." },
  { id: "nervous", quadrant: "red", ko: "긴장한", en: "Nervous", definition: "잘하고 싶거나 실수하고 싶지 않아 몸과 마음이 팽팽한 상태입니다.", meaning: "중요한 일을 앞두고 에너지가 올라간 것입니다.", situation: "면접, 발표, 첫 만남, 경기 시작 전 느낄 수 있습니다." },
  { id: "stressed", quadrant: "red", ko: "스트레스 받은", en: "Stressed", definition: "요구와 부담이 커서 몸과 마음이 지친 상태입니다.", meaning: "현재 내가 가진 힘보다 요구가 크게 느껴진다는 뜻입니다.", situation: "마감이 가까워지거나 여러 역할을 동시에 해야 할 때 생길 수 있습니다." },
  { id: "frustrated", quadrant: "red", ko: "답답한", en: "Frustrated", definition: "원하는 대로 되지 않아 막힌 느낌이 드는 감정입니다.", meaning: "목표는 있지만 방법이나 도움을 다시 찾아야 한다는 신호입니다.", situation: "열심히 했는데 결과가 안 나오거나, 말이 잘 전달되지 않을 때 느낍니다." },
  { id: "irritated", quadrant: "red", ko: "신경질난", en: "Irritated", definition: "작은 자극에도 예민하게 반응하는 상태입니다.", meaning: "피로, 배고픔, 부담처럼 기본 욕구가 영향을 주고 있을 수 있습니다.", situation: "잠을 못 잤거나, 계속 방해받거나, 마음의 여유가 없을 때 나타납니다." },
  { id: "uneasy", quadrant: "red", ko: "불편한", en: "Uneasy", definition: "무언가 좋지 않은 것 같아 마음이 가라앉지 않는 상태입니다.", meaning: "아직 말로 설명하기 어려운 위험 신호를 감지하고 있을 수 있습니다.", situation: "분위기가 어색하거나, 결정이 마음에 걸릴 때 생길 수 있습니다." },
  { id: "tense", quadrant: "red", ko: "팽팽한", en: "Tense", definition: "몸과 마음이 굳고 긴장을 풀기 어려운 상태입니다.", meaning: "내가 방어하거나 준비하고 있다는 신호입니다.", situation: "갈등이 있는 대화 전후, 경쟁 상황, 낯선 환경에서 느낄 수 있습니다." },
  { id: "restless", quadrant: "red", ko: "안절부절못하는", en: "Restless", definition: "가만히 있기 어렵고 마음이 계속 움직이는 상태입니다.", meaning: "해결하고 싶은 일이나 쌓인 에너지가 있다는 뜻일 수 있습니다.", situation: "기다림이 길어지거나, 해야 할 일을 미뤘을 때 생길 수 있습니다." },
  { id: "bothered", quadrant: "red", ko: "거슬리는", en: "Bothered", definition: "작지만 신경 쓰이는 일이 마음에 남아 있는 상태입니다.", meaning: "내 마음이 불편한 지점을 알려주는 작은 신호입니다.", situation: "누군가의 말투, 주변 환경, 애매한 약속이 마음에 걸릴 때 느낍니다." },
  { id: "concerned", quadrant: "red", ko: "염려되는", en: "Concerned", definition: "중요한 사람이나 일이 괜찮은지 신경 쓰이는 감정입니다.", meaning: "내가 그 대상에 관심과 책임감을 가지고 있다는 뜻입니다.", situation: "친구가 힘들어 보이거나, 일이 잘못될 가능성이 보일 때 나타납니다." },
  { id: "impatient", quadrant: "red", ko: "조급한", en: "Impatient", definition: "기다리기 어렵고 빨리 결과를 보고 싶은 상태입니다.", meaning: "내 기대와 실제 속도 사이에 차이가 있다는 신호입니다.", situation: "답장을 기다리거나, 줄이 길거나, 일이 느리게 진행될 때 느낄 수 있습니다." },
  { id: "jealous", quadrant: "red", ko: "질투나는", en: "Jealous", definition: "내가 원하거나 아끼는 것을 잃을까 봐 불안하고 속상한 감정입니다.", meaning: "소속감, 인정, 애정에 대한 욕구가 있다는 것을 보여줍니다.", situation: "친한 사람이 다른 사람과 더 가까워 보이거나, 비교되는 상황에서 생길 수 있습니다." },
  { id: "embarrassed", quadrant: "red", ko: "창피한", en: "Embarrassed", definition: "실수나 평가 때문에 얼굴이 뜨겁고 숨고 싶은 감정입니다.", meaning: "다른 사람에게 어떻게 보이는지가 중요하게 느껴진다는 뜻입니다.", situation: "말실수, 발표 실수, 예상치 못한 주목을 받을 때 나타납니다." },

  { id: "ecstatic", quadrant: "yellow", ko: "황홀한", en: "Ecstatic", definition: "기쁨이 매우 커서 온몸이 밝아지는 듯한 상태입니다.", meaning: "아주 중요한 바람이 이루어졌거나 깊은 만족을 느끼고 있다는 뜻입니다.", situation: "큰 목표를 이루거나, 기다리던 좋은 소식을 들었을 때 생길 수 있습니다." },
  { id: "thrilled", quadrant: "yellow", ko: "짜릿한", en: "Thrilled", definition: "기대와 기쁨이 함께 올라와 마음이 뛰는 감정입니다.", meaning: "새로운 기회나 즐거운 변화에 강하게 반응하고 있습니다.", situation: "여행을 앞두거나, 합격 소식, 특별한 초대를 받았을 때 느낄 수 있습니다." },
  { id: "elated", quadrant: "yellow", ko: "의기양양한", en: "Elated", definition: "좋은 일이 생겨 마음이 높이 떠오른 듯한 상태입니다.", meaning: "성취감과 기쁨이 나를 더 활기 있게 만들고 있습니다.", situation: "칭찬을 받거나, 어려운 일을 해냈을 때 나타납니다." },
  { id: "excited", quadrant: "yellow", ko: "신난", en: "Excited", definition: "좋은 일이 기대되어 에너지가 높아진 감정입니다.", meaning: "하고 싶은 일이나 만남에 마음이 적극적으로 향하고 있습니다.", situation: "친구를 만나기 전, 새 프로젝트를 시작할 때, 선물을 받을 때 느낄 수 있습니다." },
  { id: "inspired", quadrant: "yellow", ko: "영감을 받은", en: "Inspired", definition: "무언가를 해보고 싶은 생각과 힘이 생긴 상태입니다.", meaning: "내 안의 가능성과 창의성이 깨어나고 있다는 신호입니다.", situation: "좋은 글, 음악, 사람의 이야기를 만났을 때 생길 수 있습니다." },
  { id: "joyful", quadrant: "yellow", ko: "기쁜", en: "Joyful", definition: "마음이 환하고 즐거움이 자연스럽게 느껴지는 감정입니다.", meaning: "지금의 경험이 내게 만족과 행복을 주고 있습니다.", situation: "좋아하는 사람과 시간을 보내거나, 감사한 일이 생겼을 때 나타납니다." },
  { id: "delighted", quadrant: "yellow", ko: "매우 즐거운", en: "Delighted", definition: "예상보다 좋은 일에 마음이 밝게 반응하는 상태입니다.", meaning: "작은 선물이나 친절도 나에게 큰 의미가 될 수 있다는 뜻입니다.", situation: "뜻밖의 칭찬, 맛있는 음식, 반가운 연락을 받았을 때 느낄 수 있습니다." },
  { id: "hopeful", quadrant: "yellow", ko: "희망적인", en: "Hopeful", definition: "앞으로 좋아질 수 있다는 기대가 있는 감정입니다.", meaning: "어려움 속에서도 가능성을 보고 있다는 신호입니다.", situation: "새로운 계획을 세우거나, 문제 해결의 실마리를 찾았을 때 생깁니다." },
  { id: "playful", quadrant: "yellow", ko: "장난스러운", en: "Playful", definition: "가볍고 재미있게 표현하고 싶은 마음입니다.", meaning: "마음에 여유와 친밀감이 생겼다는 뜻일 수 있습니다.", situation: "편한 사람들과 농담하거나, 재미있는 활동을 할 때 느낍니다." },
  { id: "proud", quadrant: "yellow", ko: "자랑스러운", en: "Proud", definition: "내가 한 일이나 나의 모습이 가치 있다고 느끼는 감정입니다.", meaning: "노력과 성장을 스스로 인정하고 있다는 신호입니다.", situation: "목표를 달성하거나, 용기 있게 행동했을 때 나타납니다." },
  { id: "cheerful", quadrant: "yellow", ko: "명랑한", en: "Cheerful", definition: "밝고 가벼운 기분으로 주변을 긍정적으로 보는 상태입니다.", meaning: "마음의 에너지가 다른 사람에게도 좋은 영향을 줄 수 있습니다.", situation: "날씨가 좋거나, 일이 잘 풀리거나, 편안한 대화를 나눌 때 생깁니다." },
  { id: "optimistic", quadrant: "yellow", ko: "낙관적인", en: "Optimistic", definition: "앞으로 좋은 결과가 있을 거라고 믿는 상태입니다.", meaning: "문제를 바라보는 마음에 가능성과 신뢰가 있습니다.", situation: "새 학기, 새 일, 새로운 관계를 시작할 때 느낄 수 있습니다." },
  { id: "eager", quadrant: "yellow", ko: "간절히 기대하는", en: "Eager", definition: "빨리 해보고 싶고 적극적으로 다가가고 싶은 감정입니다.", meaning: "관심과 동기가 충분히 올라왔다는 뜻입니다.", situation: "기다리던 수업, 공연, 만남, 도전을 앞두고 생길 수 있습니다." },
  { id: "enthusiastic", quadrant: "yellow", ko: "열정적인", en: "Enthusiastic", definition: "어떤 일에 마음과 에너지를 기꺼이 쏟고 싶은 상태입니다.", meaning: "그 일이 내 가치나 흥미와 잘 맞는다는 신호입니다.", situation: "좋아하는 주제로 이야기하거나, 의미 있는 일을 맡았을 때 느낍니다." },
  { id: "amused", quadrant: "yellow", ko: "재미있는", en: "Amused", definition: "웃음이 나거나 즐거운 자극을 느끼는 감정입니다.", meaning: "마음이 가볍게 열리고 긴장이 풀리고 있다는 뜻입니다.", situation: "재미있는 영상, 농담, 귀여운 실수를 봤을 때 생깁니다." },
  { id: "happy", quadrant: "yellow", ko: "행복한", en: "Happy", definition: "기분이 좋고 현재에 만족하는 감정입니다.", meaning: "내 필요나 바람이 잘 채워지고 있다는 신호입니다.", situation: "소중한 사람과 함께 있거나, 원하는 일이 이루어졌을 때 느낍니다." },
  { id: "motivated", quadrant: "yellow", ko: "의욕적인", en: "Motivated", definition: "무언가를 시작하거나 계속할 힘이 생긴 상태입니다.", meaning: "목표가 분명하거나 보상이 의미 있게 느껴진다는 뜻입니다.", situation: "계획이 잡혔거나, 응원을 받았거나, 작은 성공을 경험했을 때 생깁니다." },
  { id: "focused", quadrant: "yellow", ko: "몰입한", en: "Focused", definition: "주의가 한 가지 일에 잘 모여 있는 상태입니다.", meaning: "내 에너지가 목표를 향해 안정적으로 쓰이고 있습니다.", situation: "공부, 운동, 만들기, 문제 해결에 깊이 들어갔을 때 느낍니다." },
  { id: "confident", quadrant: "yellow", ko: "자신 있는", en: "Confident", definition: "해낼 수 있다는 믿음이 있는 감정입니다.", meaning: "경험, 준비, 지지가 나에게 힘을 주고 있다는 뜻입니다.", situation: "충분히 연습했거나, 내 선택이 맞다고 느낄 때 생길 수 있습니다." },
  { id: "empowered", quadrant: "yellow", ko: "힘이 나는", en: "Empowered", definition: "내가 선택하고 행동할 수 있다고 느끼는 상태입니다.", meaning: "스스로를 믿고 상황에 영향을 줄 수 있다고 느끼고 있습니다.", situation: "도움을 받거나, 권한이 생기거나, 어려움을 이겨낸 뒤 느낄 수 있습니다." },
  { id: "energetic", quadrant: "yellow", ko: "활기찬", en: "Energetic", definition: "몸과 마음에 움직일 힘이 충분한 상태입니다.", meaning: "활동하거나 표현하고 싶은 에너지가 올라와 있습니다.", situation: "잘 쉬었거나, 좋은 소식을 들었거나, 즐거운 계획이 있을 때 생깁니다." },
  { id: "curious", quadrant: "yellow", ko: "호기심 있는", en: "Curious", definition: "더 알고 싶고 살펴보고 싶은 감정입니다.", meaning: "새로운 배움과 탐색을 향해 마음이 열려 있습니다.", situation: "낯선 주제, 새로운 사람, 흥미로운 질문을 만났을 때 느낍니다." },
  { id: "surprised", quadrant: "yellow", ko: "놀란", en: "Surprised", definition: "예상하지 못한 일이 생겨 주의가 확 모이는 감정입니다.", meaning: "마음이 새 정보를 빠르게 받아들이려는 상태입니다.", situation: "뜻밖의 선물, 갑작스러운 발표, 예상 밖의 결과를 만났을 때 생깁니다." },
  { id: "silly", quadrant: "yellow", ko: "엉뚱한", en: "Silly", definition: "진지함을 잠시 내려놓고 가볍게 행동하고 싶은 상태입니다.", meaning: "편안함과 즐거움이 있어 자유롭게 표현하고 있다는 뜻입니다.", situation: "친구들과 웃고 떠들거나, 장난스러운 분위기에서 느낄 수 있습니다." },
  { id: "alert", quadrant: "yellow", ko: "또렷한", en: "Alert", definition: "주변을 잘 알아차리고 반응할 준비가 된 상태입니다.", meaning: "정신이 깨어 있고 집중할 에너지가 있다는 신호입니다.", situation: "중요한 설명을 듣거나, 빠른 판단이 필요한 상황에서 생길 수 있습니다." },

  { id: "despairing", quadrant: "blue", ko: "절망적인", en: "Despairing", definition: "좋아질 가능성이 거의 없다고 느껴지는 깊은 슬픔입니다.", meaning: "지금은 혼자 버티기보다 도움과 연결이 필요하다는 신호일 수 있습니다.", situation: "큰 실패, 상실, 반복된 좌절을 겪었을 때 느낄 수 있습니다." },
  { id: "miserable", quadrant: "blue", ko: "비참한", en: "Miserable", definition: "몸과 마음이 모두 괴롭고 힘든 상태입니다.", meaning: "내가 돌봄과 휴식을 절실히 필요로 한다는 뜻일 수 있습니다.", situation: "아픈 몸으로 힘든 일을 겪거나, 마음의 상처가 깊을 때 생깁니다." },
  { id: "hopeless", quadrant: "blue", ko: "희망 없는", en: "Hopeless", definition: "앞으로 나아질 길이 보이지 않는다고 느끼는 상태입니다.", meaning: "시야가 좁아질 만큼 지쳤다는 신호일 수 있습니다.", situation: "해결책이 계속 실패하거나, 기다리던 변화가 오지 않을 때 느낍니다." },
  { id: "alienated", quadrant: "blue", ko: "소외된", en: "Alienated", definition: "사람들 사이에 있어도 떨어져 있는 듯한 감정입니다.", meaning: "이해받고 연결되고 싶은 욕구가 채워지지 않았다는 뜻입니다.", situation: "대화에 끼지 못하거나, 내 생각이 받아들여지지 않을 때 생깁니다." },
  { id: "depressed", quadrant: "blue", ko: "우울한", en: "Depressed", definition: "기운과 흥미가 줄고 마음이 무겁게 가라앉은 상태입니다.", meaning: "오래 지속된다면 전문가나 믿을 만한 사람에게 도움을 요청하는 것이 중요합니다.", situation: "상실, 긴 스트레스, 외로움, 실패감이 이어질 때 느낄 수 있습니다." },
  { id: "heartbroken", quadrant: "blue", ko: "마음이 찢어진", en: "Heartbroken", definition: "소중한 관계나 기대가 깨져 깊이 아픈 감정입니다.", meaning: "그만큼 무언가를 진심으로 아꼈다는 뜻이기도 합니다.", situation: "이별, 배신, 큰 실망, 소중한 사람과의 갈등 뒤에 생길 수 있습니다." },
  { id: "grief-stricken", quadrant: "blue", ko: "애통한", en: "Grief-stricken", definition: "상실 때문에 깊은 슬픔에 잠긴 상태입니다.", meaning: "마음이 잃어버린 것을 천천히 받아들이는 과정에 있습니다.", situation: "사람, 반려동물, 중요한 기회나 장소를 잃었을 때 느낍니다." },
  { id: "lonely", quadrant: "blue", ko: "외로운", en: "Lonely", definition: "곁에 사람이 있어도 마음이 연결되지 않는다고 느끼는 감정입니다.", meaning: "소속감과 따뜻한 관계가 필요하다는 신호입니다.", situation: "혼자 있는 시간이 길거나, 내 이야기를 나눌 사람이 없다고 느낄 때 생깁니다." },
  { id: "isolated", quadrant: "blue", ko: "고립된", en: "Isolated", definition: "도움이나 관계에서 떨어져 혼자 남겨진 듯한 상태입니다.", meaning: "다시 연결될 작은 통로가 필요하다는 뜻일 수 있습니다.", situation: "새로운 환경에 적응 중이거나, 주변과 대화가 끊겼을 때 느낍니다." },
  { id: "disappointed", quadrant: "blue", ko: "실망한", en: "Disappointed", definition: "기대했던 것보다 결과가 좋지 않아 마음이 내려앉은 감정입니다.", meaning: "내가 기대했던 바가 중요했다는 신호입니다.", situation: "약속이 취소되거나, 노력한 만큼 결과가 나오지 않았을 때 생깁니다." },
  { id: "sad", quadrant: "blue", ko: "슬픈", en: "Sad", definition: "마음이 아프고 눈물이 날 것 같은 감정입니다.", meaning: "상실, 그리움, 아쉬움을 돌볼 시간이 필요하다는 뜻입니다.", situation: "헤어짐, 속상한 말, 아쉬운 결과를 경험했을 때 느낍니다." },
  { id: "hurt", quadrant: "blue", ko: "상처받은", en: "Hurt", definition: "말이나 행동 때문에 마음이 아픈 상태입니다.", meaning: "내가 존중받고 싶었던 부분이 건드려졌다는 신호입니다.", situation: "무시당하거나, 비난을 듣거나, 믿었던 사람에게 실망했을 때 생깁니다." },
  { id: "gloomy", quadrant: "blue", ko: "침울한", en: "Gloomy", definition: "밝은 기분이 잘 들지 않고 마음이 흐린 상태입니다.", meaning: "기운을 회복할 조용한 시간이 필요할 수 있습니다.", situation: "날씨, 피로, 걱정, 아쉬운 일이 겹칠 때 나타납니다." },
  { id: "pessimistic", quadrant: "blue", ko: "비관적인", en: "Pessimistic", definition: "좋지 않은 결과를 먼저 예상하는 상태입니다.", meaning: "스스로를 보호하려고 실망을 미리 준비하고 있을 수 있습니다.", situation: "반복된 실패를 겪었거나, 자신감이 낮아졌을 때 느낍니다." },
  { id: "melancholy", quadrant: "blue", ko: "쓸쓸한", en: "Melancholy", definition: "조용하고 깊은 슬픔이나 그리움이 있는 감정입니다.", meaning: "마음이 지난 일이나 소중한 기억을 천천히 바라보고 있습니다.", situation: "옛 추억이 떠오르거나, 계절 변화와 함께 마음이 가라앉을 때 생깁니다." },
  { id: "tired", quadrant: "blue", ko: "피곤한", en: "Tired", definition: "몸과 마음의 힘이 줄어든 상태입니다.", meaning: "쉬어야 한다는 가장 기본적인 신호입니다.", situation: "잠이 부족하거나, 많은 일을 해낸 뒤, 감정적으로 지친 뒤 느낍니다." },
  { id: "drained", quadrant: "blue", ko: "기진맥진한", en: "Drained", definition: "에너지가 거의 다 빠져나간 듯한 상태입니다.", meaning: "더 밀어붙이기보다 회복을 우선해야 한다는 뜻입니다.", situation: "긴 회의, 갈등, 과도한 공부나 일을 마친 뒤 생깁니다." },
  { id: "bored", quadrant: "blue", ko: "지루한", en: "Bored", definition: "흥미나 자극이 부족해서 마음이 늘어진 상태입니다.", meaning: "새로운 자극, 의미, 선택권이 필요하다는 신호일 수 있습니다.", situation: "반복적인 일을 하거나, 하고 싶은 일이 막혔을 때 느낍니다." },
  { id: "apathetic", quadrant: "blue", ko: "무기력한", en: "Apathetic", definition: "관심이나 의욕이 거의 느껴지지 않는 상태입니다.", meaning: "마음이 너무 지쳐 감정을 잠시 꺼두고 있을 수 있습니다.", situation: "스트레스가 오래 이어지거나, 결과가 내 통제 밖이라고 느낄 때 생깁니다." },
  { id: "guilty", quadrant: "blue", ko: "죄책감 드는", en: "Guilty", definition: "내 행동이 잘못되었을 수 있다고 느껴 마음이 무거운 감정입니다.", meaning: "내 가치와 행동을 다시 맞추고 싶다는 신호입니다.", situation: "누군가에게 상처를 줬다고 느끼거나, 약속을 지키지 못했을 때 생깁니다." },
  { id: "ashamed", quadrant: "blue", ko: "부끄러운", en: "Ashamed", definition: "나 자신이 부족하거나 잘못된 사람처럼 느껴지는 감정입니다.", meaning: "자기비난이 커질 수 있어 따뜻한 시선이 필요한 순간입니다.", situation: "실패를 크게 받아들이거나, 남의 평가를 두려워할 때 나타납니다." },
  { id: "regretful", quadrant: "blue", ko: "후회되는", en: "Regretful", definition: "지난 선택을 다르게 했으면 좋았겠다고 느끼는 감정입니다.", meaning: "앞으로 더 나은 선택을 하고 싶다는 배움의 신호입니다.", situation: "말을 세게 했거나, 기회를 놓쳤거나, 준비가 부족했다고 느낄 때 생깁니다." },
  { id: "insecure", quadrant: "blue", ko: "불안정한", en: "Insecure", definition: "나 자신이나 관계에 확신이 부족한 상태입니다.", meaning: "인정, 안정감, 확인이 필요하다는 뜻일 수 있습니다.", situation: "비교를 하거나, 거절당할까 걱정되거나, 실수 후 자신감이 떨어졌을 때 느낍니다." },
  { id: "helpless", quadrant: "blue", ko: "무력한", en: "Helpless", definition: "내가 할 수 있는 일이 없다고 느끼는 상태입니다.", meaning: "통제할 수 있는 작은 행동을 다시 찾는 것이 필요할 수 있습니다.", situation: "문제가 너무 크거나, 결정권이 없다고 느낄 때 생깁니다." },
  { id: "exhausted", quadrant: "blue", ko: "완전히 지친", en: "Exhausted", definition: "몸과 마음이 한계에 가까울 만큼 지친 상태입니다.", meaning: "회복, 수면, 도움 요청이 필요한 강한 신호입니다.", situation: "오랜 시간 쉬지 못했거나, 감정적으로 힘든 일이 계속된 뒤 나타납니다." },

  { id: "serene", quadrant: "green", ko: "고요한", en: "Serene", definition: "마음이 맑고 조용하게 안정된 상태입니다.", meaning: "안전감과 균형이 잘 느껴지고 있다는 뜻입니다.", situation: "조용한 산책, 깊은 호흡, 평화로운 공간에 있을 때 느낄 수 있습니다." },
  { id: "peaceful", quadrant: "green", ko: "평화로운", en: "Peaceful", definition: "갈등이나 긴장이 적고 마음이 편안한 감정입니다.", meaning: "지금의 환경이 나에게 안정감을 주고 있습니다.", situation: "할 일을 마치고 쉬거나, 편한 사람과 함께 있을 때 생깁니다." },
  { id: "tranquil", quadrant: "green", ko: "잔잔한", en: "Tranquil", definition: "생각과 감정의 물결이 잔잔해진 상태입니다.", meaning: "내 마음이 천천히 회복되고 있다는 신호입니다.", situation: "자연을 보거나, 조용한 음악을 듣거나, 혼자 쉬는 시간에 느낍니다." },
  { id: "content", quadrant: "green", ko: "만족한", en: "Content", definition: "지금 가진 것과 현재 상황에 편안히 만족하는 감정입니다.", meaning: "더 많은 것을 원하기보다 현재를 받아들이고 있습니다.", situation: "식사 후, 하루 일을 잘 마친 뒤, 소박한 행복을 느낄 때 생깁니다." },
  { id: "fulfilled", quadrant: "green", ko: "충만한", en: "Fulfilled", definition: "의미 있는 것이 채워져 마음이 꽉 찬 상태입니다.", meaning: "내 가치와 행동이 잘 연결되었다는 뜻입니다.", situation: "도움이 되는 일을 했거나, 중요한 목표를 마쳤을 때 느낄 수 있습니다." },
  { id: "relaxed", quadrant: "green", ko: "느긋한", en: "Relaxed", definition: "몸과 마음의 긴장이 풀린 상태입니다.", meaning: "지금은 쉬어도 된다고 마음이 느끼고 있습니다.", situation: "목욕, 휴식, 안전한 공간, 여유로운 주말에 생길 수 있습니다." },
  { id: "calm", quadrant: "green", ko: "차분한", en: "Calm", definition: "감정이 크게 흔들리지 않고 안정된 상태입니다.", meaning: "상황을 또렷하게 바라볼 여유가 있다는 신호입니다.", situation: "깊게 숨을 쉬었거나, 문제가 정리되었거나, 편안한 대화를 나눌 때 느낍니다." },
  { id: "safe", quadrant: "green", ko: "안전한", en: "Safe", definition: "위협이 없고 보호받는다고 느끼는 감정입니다.", meaning: "몸과 마음이 방어를 내려놓을 수 있다는 뜻입니다.", situation: "믿을 수 있는 사람 곁, 익숙한 장소, 따뜻한 돌봄 속에서 생깁니다." },
  { id: "secure", quadrant: "green", ko: "든든한", en: "Secure", definition: "흔들림이 적고 믿을 수 있는 기반이 있다고 느끼는 상태입니다.", meaning: "관계나 상황에서 안정감을 얻고 있습니다.", situation: "약속이 지켜지거나, 누군가 나를 지지해줄 때 느낄 수 있습니다." },
  { id: "balanced", quadrant: "green", ko: "균형 잡힌", en: "Balanced", definition: "마음, 몸, 일이 무리 없이 맞춰진 상태입니다.", meaning: "내 에너지와 생활 리듬이 적절하게 유지되고 있습니다.", situation: "일과 휴식이 잘 나뉘었거나, 감정을 잘 조절했을 때 생깁니다." },
  { id: "grateful", quadrant: "green", ko: "감사한", en: "Grateful", definition: "받은 도움이나 좋은 일을 소중하게 느끼는 감정입니다.", meaning: "내 삶의 긍정적인 연결을 알아차리고 있다는 뜻입니다.", situation: "친절을 받거나, 누군가의 배려를 떠올릴 때 느낍니다." },
  { id: "loving", quadrant: "green", ko: "사랑이 느껴지는", en: "Loving", definition: "누군가를 따뜻하게 아끼고 싶은 마음입니다.", meaning: "관계 안에서 애정과 연결감이 살아 있습니다.", situation: "가족, 친구, 연인, 반려 대상과 따뜻한 시간을 보낼 때 생깁니다." },
  { id: "trusting", quadrant: "green", ko: "신뢰하는", en: "Trusting", definition: "상대나 상황을 믿고 마음을 맡길 수 있는 상태입니다.", meaning: "안전한 경험이 쌓여 경계가 낮아졌다는 뜻입니다.", situation: "약속을 지키는 사람과 함께하거나, 솔직한 대화를 나눌 때 느낍니다." },
  { id: "accepted", quadrant: "green", ko: "받아들여진", en: "Accepted", definition: "있는 그대로의 내가 인정받는다고 느끼는 감정입니다.", meaning: "소속감과 존중이 채워지고 있다는 신호입니다.", situation: "내 이야기를 판단 없이 들어주거나, 공동체에 환영받을 때 생깁니다." },
  { id: "valued", quadrant: "green", ko: "소중히 여겨진", en: "Valued", definition: "내 존재나 노력이 중요하게 여겨진다고 느끼는 감정입니다.", meaning: "인정과 존중의 욕구가 채워지고 있습니다.", situation: "감사의 말을 듣거나, 내가 한 일이 도움이 되었다고 들을 때 느낍니다." },
  { id: "thoughtful", quadrant: "green", ko: "사려 깊은", en: "Thoughtful", definition: "차분히 생각하고 배려하려는 마음이 있는 상태입니다.", meaning: "감정이 안정되어 주변과 나를 함께 살필 수 있습니다.", situation: "누군가를 도와주고 싶거나, 중요한 결정을 천천히 생각할 때 생깁니다." },
  { id: "reflective", quadrant: "green", ko: "성찰하는", en: "Reflective", definition: "지난 경험과 내 마음을 조용히 돌아보는 상태입니다.", meaning: "배움과 이해를 만들 준비가 되어 있다는 뜻입니다.", situation: "일기 쓰기, 대화 후 생각 정리, 하루 마무리 시간에 느낍니다." },
  { id: "comfortable", quadrant: "green", ko: "편안한", en: "Comfortable", definition: "몸과 마음이 불편하지 않고 자연스러운 상태입니다.", meaning: "환경이나 관계가 나에게 잘 맞고 있다는 신호입니다.", situation: "익숙한 장소, 편한 옷, 친한 사람들과 있을 때 생깁니다." },
  { id: "easygoing", quadrant: "green", ko: "태평한", en: "Easygoing", definition: "작은 일에 크게 흔들리지 않고 여유로운 상태입니다.", meaning: "지금은 통제보다 흐름을 받아들일 수 있다는 뜻입니다.", situation: "일정이 여유롭거나, 결과에 대한 압박이 적을 때 느낍니다." },
  { id: "patient", quadrant: "green", ko: "인내심 있는", en: "Patient", definition: "기다림이나 어려움을 차분히 견딜 수 있는 상태입니다.", meaning: "내 마음이 충분한 여유와 목적을 가지고 있습니다.", situation: "누군가를 기다리거나, 배움이 천천히 진행될 때 생깁니다." },
  { id: "sleepy", quadrant: "green", ko: "졸린", en: "Sleepy", definition: "잠이 오고 몸이 쉬고 싶어 하는 상태입니다.", meaning: "회복을 위해 수면이 필요하다는 신호입니다.", situation: "밤이 늦었거나, 식사 후, 긴장이 풀린 뒤 느낄 수 있습니다." },
  { id: "mellow", quadrant: "green", ko: "부드러운", en: "Mellow", definition: "감정이 부드럽고 편안하게 낮아진 상태입니다.", meaning: "강한 자극보다 온화한 흐름에 머물고 있습니다.", situation: "따뜻한 음악, 느린 대화, 안정된 분위기에서 생깁니다." },
  { id: "compassionate", quadrant: "green", ko: "연민 어린", en: "Compassionate", definition: "다른 사람의 어려움을 이해하고 돕고 싶은 마음입니다.", meaning: "내 안의 따뜻함과 연결감이 움직이고 있습니다.", situation: "힘든 사람의 이야기를 듣거나, 누군가를 위로하고 싶을 때 느낍니다." },
  { id: "connected", quadrant: "green", ko: "연결된", en: "Connected", definition: "다른 사람이나 세상과 이어져 있다고 느끼는 감정입니다.", meaning: "소속감과 함께함이 채워지고 있다는 뜻입니다.", situation: "진솔한 대화, 함께 웃는 순간, 공동의 목표를 나눌 때 생깁니다." },
  { id: "rested", quadrant: "green", ko: "잘 쉰", en: "Rested", definition: "충분히 쉬어 몸과 마음이 회복된 상태입니다.", meaning: "다시 움직일 기본 에너지가 채워졌다는 신호입니다.", situation: "잠을 잘 자고 일어났거나, 휴식 후 몸이 가벼울 때 느낄 수 있습니다." }
];

const quadrantMeta = {
  red: { gridId: "redGrid", label: "빨강: 에너지 높음 + 불편함", color: "#c81e1e" },
  yellow: { gridId: "yellowGrid", label: "노랑: 에너지 높음 + 편안함", color: "#eab308" },
  blue: { gridId: "blueGrid", label: "파랑: 에너지 낮음 + 불편함", color: "#1d4ed8" },
  green: { gridId: "greenGrid", label: "초록: 에너지 낮음 + 편안함", color: "#15803d" }
};

const selected = new Map();
let activeEmotion = null;
let currentUser = null;
let authMode = "login";

const authForm = document.querySelector("#authForm");
const emailInput = document.querySelector("#emailInput");
const passwordInput = document.querySelector("#passwordInput");
const authDialog = document.querySelector("#authDialog");
const authDialogTitle = document.querySelector("#authDialogTitle");
const authSubmitBtn = document.querySelector("#authSubmitBtn");
const authCloseBtn = document.querySelector("#authCloseBtn");
const openLoginBtn = document.querySelector("#openLoginBtn");
const openSignupBtn = document.querySelector("#openSignupBtn");
const logoutBtn = document.querySelector("#logoutBtn");
const deleteAccountBtn = document.querySelector("#deleteAccountBtn");
const authButtons = document.querySelector("#authButtons");
const accountActions = document.querySelector("#accountActions");
const userInfo = document.querySelector("#userInfo");
const moodTabBtn = document.querySelector("#moodTabBtn");
const journalTabBtn = document.querySelector("#journalTabBtn");
const moodView = document.querySelector("#moodView");
const journalView = document.querySelector("#journalView");
const selectedCount = document.querySelector("#selectedCount");
const saveBtn = document.querySelector("#saveBtn");
const saveStatus = document.querySelector("#saveStatus");
const historyList = document.querySelector("#historyList");
const historyStatus = document.querySelector("#historyStatus");
const historyDateInput = document.querySelector("#historyDateInput");
const dialog = document.querySelector("#emotionDialog");
const dialogBadge = document.querySelector("#dialogBadge");
const dialogTitle = document.querySelector("#dialogTitle");
const dialogEnglish = document.querySelector("#dialogEnglish");
const dialogDefinition = document.querySelector("#dialogDefinition");
const dialogMeaning = document.querySelector("#dialogMeaning");
const dialogSituation = document.querySelector("#dialogSituation");
const reasonInput = document.querySelector("#reasonInput");
const addSelectionBtn = document.querySelector("#addSelectionBtn");
const removeSelectionBtn = document.querySelector("#removeSelectionBtn");

function renderEmotionCards() {
  emotions.forEach((emotion) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "emotion-card";
    button.dataset.emotionId = emotion.id;
    button.innerHTML = `
      <span class="emotion-ko">${emotion.ko}</span>
      <span class="emotion-en">${emotion.en}</span>
    `;
    button.addEventListener("click", () => openEmotionDialog(emotion));
    document.querySelector(`#${quadrantMeta[emotion.quadrant].gridId}`).append(button);
  });
}

function openEmotionDialog(emotion) {
  activeEmotion = emotion;
  const meta = quadrantMeta[emotion.quadrant];
  const saved = selected.get(emotion.id);

  dialogBadge.textContent = meta.label;
  dialogBadge.style.background = meta.color;
  dialogTitle.textContent = emotion.ko;
  dialogEnglish.textContent = emotion.en;
  dialogDefinition.textContent = emotion.definition;
  dialogMeaning.textContent = emotion.meaning;
  dialogSituation.textContent = emotion.situation;
  reasonInput.value = saved?.reason ?? "";
  removeSelectionBtn.classList.toggle("hidden", !saved);
  addSelectionBtn.textContent = saved ? "이유 수정하기" : "감정 선택하기";
  dialog.showModal();
}

function updateSelectedUi() {
  selectedCount.textContent = `${selected.size}개`;
  saveBtn.disabled = selected.size === 0 || !currentUser;

  document.querySelectorAll(".emotion-card").forEach((card) => {
    card.classList.toggle("selected", selected.has(card.dataset.emotionId));
  });
}

function getDateKey(date = new Date()) {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function showView(viewName) {
  const isJournal = viewName === "journal";

  moodTabBtn.classList.toggle("active", !isJournal);
  journalTabBtn.classList.toggle("active", isJournal);
  moodView.classList.toggle("active", !isJournal);
  journalView.classList.toggle("active", isJournal);

  if (isJournal) {
    loadHistoryForSelectedDate();
  }
}

function showToast(message) {
  saveStatus.textContent = message;
  window.setTimeout(() => {
    if (saveStatus.textContent === message) {
      saveStatus.textContent = "";
    }
  }, 3500);
}

function createHistoryEmotion(emotion) {
  const wrapper = document.createElement("div");
  wrapper.className = "history-emotion";

  const title = document.createElement("strong");
  title.textContent = `${emotion.ko} / ${emotion.en}`;

  const reason = document.createElement("p");
  reason.textContent = emotion.reason ? emotion.reason : "이유를 적지 않았습니다.";

  wrapper.append(title, reason);
  return wrapper;
}

function getEntryTime(entry) {
  return entry.createdAt?.toDate?.() ?? new Date(0);
}

async function getEntriesForDate(dateKey) {
  try {
    const entriesQuery = query(
      collection(db, "emotionEntries"),
      where("uid", "==", currentUser.uid),
      where("dateKey", "==", dateKey),
      limit(100)
    );
    const snapshot = await getDocs(entriesQuery);
    return snapshot.docs.map((docSnap) => ({ ...docSnap.data(), ref: docSnap.ref }));
  } catch (error) {
    console.warn("날짜별 빠른 검색이 실패해서 기본 검색으로 다시 시도합니다.", error);
    const fallbackQuery = query(collection(db, "emotionEntries"), where("uid", "==", currentUser.uid), limit(500));
    const snapshot = await getDocs(fallbackQuery);
    return snapshot.docs
      .map((docSnap) => ({ ...docSnap.data(), ref: docSnap.ref }))
      .filter((entry) => entry.dateKey === dateKey);
  }
}

async function deleteHistoryEntry(entry) {
  if (!entry.ref) return;

  const emotionNames = entry.emotions.map((emotion) => emotion.ko).join(", ");
  const confirmed = confirm(`이 감정 기록을 삭제할까요?\n\n${emotionNames}`);
  if (!confirmed) return;

  try {
    await deleteDoc(entry.ref);
    await loadHistoryForSelectedDate();
  } catch (error) {
    console.error(error);
    alert("기록을 삭제하지 못했습니다. 잠시 후 다시 시도해주세요.");
  }
}

async function loadHistoryForSelectedDate() {
  historyList.innerHTML = "";
  const selectedDateKey = historyDateInput.value || getDateKey();

  if (!currentUser) {
    historyStatus.textContent = "로그인하면 날짜별 기록을 볼 수 있습니다.";
    return;
  }

  historyStatus.textContent = `${selectedDateKey} 기록을 불러오는 중입니다.`;

  try {
    const entries = (await getEntriesForDate(selectedDateKey))
      .sort((a, b) => getEntryTime(b) - getEntryTime(a))
      .slice(0, 100);

    if (entries.length === 0) {
      historyStatus.textContent = `${selectedDateKey}에 저장한 감정이 없습니다.`;
      return;
    }

    historyStatus.textContent = `${selectedDateKey}에 ${entries.length}번 저장했습니다.`;

    entries.forEach((entry) => {
      const createdAt = getEntryTime(entry);
      const card = document.createElement("article");
      card.className = "history-card";

      const cardHead = document.createElement("div");
      cardHead.className = "history-card-head";

      const time = document.createElement("div");
      time.className = "history-time";
      time.textContent = createdAt.toLocaleString("ko-KR");

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "history-delete-btn";
      deleteBtn.textContent = "삭제";
      deleteBtn.addEventListener("click", () => deleteHistoryEntry(entry));

      const emotionList = document.createElement("div");
      emotionList.className = "history-emotions";
      entry.emotions.forEach((emotion) => emotionList.append(createHistoryEmotion(emotion)));

      cardHead.append(time, deleteBtn);
      card.append(cardHead, emotionList);
      historyList.append(card);
    });
  } catch (error) {
    console.error(error);
    historyStatus.textContent = "기록을 불러오지 못했습니다. Firestore 규칙이나 색인을 확인해주세요.";
  }
}

async function saveSelectedEmotions() {
  if (!currentUser) {
    alert("먼저 이메일로 로그인해주세요.");
    return;
  }

  const payload = [...selected.values()].map((item) => ({
    id: item.emotion.id,
    quadrant: item.emotion.quadrant,
    ko: item.emotion.ko,
    en: item.emotion.en,
    definition: item.emotion.definition,
    meaning: item.emotion.meaning,
    situation: item.emotion.situation,
    reason: item.reason.trim()
  }));

  if (payload.length === 0) return;

  saveBtn.disabled = true;
  saveBtn.textContent = "저장 중";

  try {
    await addDoc(collection(db, "emotionEntries"), {
      uid: currentUser.uid,
      userEmail: currentUser.email,
      dateKey: getDateKey(),
      emotions: payload,
      createdAt: serverTimestamp()
    });
    selected.clear();
    updateSelectedUi();
    showToast("감정일기를 저장했습니다.");
  } catch (error) {
    console.error(error);
    alert("저장하지 못했습니다. Firebase 설정과 Firestore 사용 여부를 확인해주세요.");
  } finally {
    saveBtn.textContent = "선택한 감정 저장";
    updateSelectedUi();
  }
}

async function deleteAccountAndData() {
  if (!currentUser) return;

  const confirmed = confirm("탈퇴하면 오늘의 감정일기 앱 계정과 저장된 감정 기록이 삭제됩니다. 계속할까요?");
  if (!confirmed) return;

  try {
    const entriesQuery = query(collection(db, "emotionEntries"), where("uid", "==", currentUser.uid));
    const snapshot = await getDocs(entriesQuery);
    await Promise.all(snapshot.docs.map((docSnap) => deleteDoc(docSnap.ref)));
    await deleteUser(currentUser);
    alert("탈퇴가 완료되었습니다.");
  } catch (error) {
    console.error(error);
    alert("탈퇴하지 못했습니다. 오래 전에 로그인했다면 로그아웃 후 다시 로그인한 다음 탈퇴를 눌러주세요.");
  }
}

function getAuthInputs() {
  return {
    email: emailInput.value.trim(),
    password: passwordInput.value
  };
}

function openAuthDialog(mode) {
  authMode = mode;
  authDialogTitle.textContent = mode === "signup" ? "회원가입" : "로그인";
  authSubmitBtn.textContent = mode === "signup" ? "회원가입" : "로그인";
  emailInput.value = "";
  passwordInput.value = "";
  authDialog.showModal();
  emailInput.focus();
}

function getAuthErrorMessage(error) {
  const messages = {
    "auth/email-already-in-use": "이미 가입된 이메일입니다. 로그인 버튼을 눌러주세요.",
    "auth/invalid-email": "이메일 주소 모양이 올바르지 않습니다.",
    "auth/missing-password": "비밀번호를 입력해주세요.",
    "auth/weak-password": "비밀번호는 6자 이상으로 만들어주세요.",
    "auth/invalid-credential": "이메일 또는 비밀번호가 맞지 않습니다.",
    "auth/user-not-found": "가입되지 않은 이메일입니다. 회원가입을 먼저 해주세요.",
    "auth/wrong-password": "비밀번호가 맞지 않습니다.",
    "auth/operation-not-allowed": "Firebase Authentication에서 Email/Password 로그인을 켜주세요.",
    "auth/requires-recent-login": "회원탈퇴는 보안을 위해 다시 로그인한 뒤 시도해야 합니다."
  };

  return messages[error.code] ?? `처리 중 오류가 발생했습니다.\n\n오류 코드: ${error.code ?? "알 수 없음"}`;
}

async function signUpWithEmail() {
  const { email, password } = getAuthInputs();

  if (!email || !password) {
    alert("이메일과 비밀번호를 모두 입력해주세요.");
    return;
  }

  try {
    await createUserWithEmailAndPassword(auth, email, password);
    passwordInput.value = "";
    authDialog.close();
    alert("회원가입이 완료되었습니다.");
  } catch (error) {
    console.error(error);
    alert(getAuthErrorMessage(error));
  }
}

async function logInWithEmail() {
  const { email, password } = getAuthInputs();

  if (!email || !password) {
    alert("이메일과 비밀번호를 모두 입력해주세요.");
    return;
  }

  try {
    await signInWithEmailAndPassword(auth, email, password);
    passwordInput.value = "";
    authDialog.close();
  } catch (error) {
    console.error(error);
    alert(getAuthErrorMessage(error));
  }
}

authForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (authMode === "signup") {
    signUpWithEmail();
    return;
  }

  logInWithEmail();
});
openLoginBtn.addEventListener("click", () => openAuthDialog("login"));
openSignupBtn.addEventListener("click", () => openAuthDialog("signup"));
authCloseBtn.addEventListener("click", () => authDialog.close());
logoutBtn.addEventListener("click", () => signOut(auth));
deleteAccountBtn.addEventListener("click", deleteAccountAndData);
saveBtn.addEventListener("click", saveSelectedEmotions);
moodTabBtn.addEventListener("click", () => showView("mood"));
journalTabBtn.addEventListener("click", () => showView("journal"));
historyDateInput.addEventListener("change", loadHistoryForSelectedDate);

addSelectionBtn.addEventListener("click", () => {
  if (!activeEmotion) return;
  selected.set(activeEmotion.id, {
    emotion: activeEmotion,
    reason: reasonInput.value
  });
  updateSelectedUi();
  dialog.close();
});

removeSelectionBtn.addEventListener("click", () => {
  if (!activeEmotion) return;
  selected.delete(activeEmotion.id);
  updateSelectedUi();
  dialog.close();
});

onAuthStateChanged(auth, (user) => {
  currentUser = user;
  const isLoggedIn = Boolean(user);

  userInfo.textContent = isLoggedIn ? `${user.email}님 로그인 중` : "로그인이 필요합니다";
  authButtons.classList.toggle("hidden", isLoggedIn);
  accountActions.classList.toggle("hidden", !isLoggedIn);

  updateSelectedUi();
  loadHistoryForSelectedDate();
});

historyDateInput.value = getDateKey();
renderEmotionCards();
