// 트리의 아홉 층. 층마다 장소, 장식 한 벌, 곡, 새 퍼즐 장치가 다르다. 층의 경계는 트리 가지의 경계와 같다.
// set의 자리(0~5)는 엔진의 kind다. 자리마다 색 계열을 지켜 층이 바뀌어도 눈이 헤매지 않는다: 빨강 초록 금색 하늘 갈색 보라
const floor = (id, from, to, name, set, news, intro) => ({ id, from, to, name, set, news, intro, music: `floor${id}` });
export const FLOORS = [
  floor(1, 1, 5, '골목 장식 가게', ['bauble', 'tree', 'bell', 'flake', 'cookie', 'sock'], null, '눈 오는 골목에 가게 문을 열었어요.'),
  floor(2, 6, 10, '얼어붙은 연못', ['mitten', 'fir', 'skate', 'icicle', 'log', 'scarf'], 'frost', '서리 낀 칸에서 맞추면 얼음이 녹아요.'),
  floor(3, 11, 15, '선물 포장 작업실', ['ribbon', 'wreath', 'star', 'giftbox', 'teddy', 'spool'], 'box', '상자는 옆에서 맞춰 뜯고, 묶인 장식은 맞춰서 풀어요.'),
  floor(4, 16, 19, '코코아 카페', ['berry', 'macaron', 'lemon', 'mug', 'muffin', 'grape'], 'cocoa', '코코아 잔 아래를 치워서 맨 아래 칸까지 내려보내요.'),
  floor(5, 20, 23, '장난감 공방', ['car', 'dino', 'drum', 'robot', 'horse', 'top'], 'belt', '한 수를 둘 때마다 벨트 위 장식이 한 칸씩 움직여요.'),
  floor(6, 24, 27, '등불 골목', ['lantern', 'holly', 'candle', 'moon', 'acorn', 'umbrella'], 'lamp', '등불 옆에서 세 번 맞추면 불이 켜지며 가로세로를 비춰요.'),
  floor(7, 28, 31, '오로라 언덕', ['tent', 'leaf', 'compass', 'crystal', 'owlet', 'gem'], 'aurora', '오로라 장식은 한 수마다 다음 장식으로 바뀌어요.'),
  floor(8, 32, 37, '눈보라 산장', ['jam', 'cactus', 'cheese', 'snowman', 'pinecone', 'yarn'], 'drift', '눈더미를 치우지 않고 한 수를 넘기면 옆으로 번져요.'),
  floor(9, 38, 40, '산타의 썰매 출발장', ['santahat', 'sack', 'jingle', 'letter', 'dodam', 'sleigh'], 'star', '별길 칸에 그려진 장식을 바로 그 자리에서 맞추면 썰매가 날아갈 길이 켜져요.'),
];
export const floorOf = (id) => FLOORS.find((f) => id >= f.from && id <= f.to);
/** 주문의 이름(KINDS)은 자리 이름일 뿐이고, 화면에는 그 층의 장식이 나온다 */
export const ORNAMENT_NAMES = {
  bauble: '유리 방울', tree: '꼬마 트리', bell: '종', flake: '눈송이', cookie: '진저 쿠키', sock: '양말', mitten: '벙어리장갑', fir: '전나무 가지', skate: '금빛 스케이트', icicle: '고드름', log: '통나무', scarf: '목도리',
  ribbon: '리본', wreath: '리스', star: '별 장식', giftbox: '선물 상자', teddy: '곰 인형', spool: '실타래', berry: '딸기', macaron: '마카롱', lemon: '레몬 조각', mug: '찻잔', muffin: '머핀', grape: '포도',
  car: '장난감 자동차', dino: '아기 공룡', drum: '북', robot: '로봇', horse: '흔들 목마', top: '팽이', lantern: '종이 등', holly: '호랑가시 잎', candle: '초', moon: '달', acorn: '도토리', umbrella: '우산',
  tent: '텐트', leaf: '나뭇잎', compass: '나침반', crystal: '얼음 결정', owlet: '아기 부엉이', gem: '보석', jam: '딸기잼', cactus: '선인장', cheese: '치즈', snowman: '눈사람', pinecone: '솔방울', yarn: '털실',
  santahat: '산타 모자', sack: '선물 자루', jingle: '썰매 방울', letter: '편지', dodam: '사슴 도담이', sleigh: '썰매',
};
