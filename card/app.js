/* ==========================================================================
   도율파더 10초 새해·생일·응원 카드 & 문구 생성기 — app.js
   · 순수 정적 JS (외부 API·AI 호출 없음)
   · 1080×1080 HTML5 Canvas 카드 렌더링 (테마 6종 / 명조·고딕 글씨체)
   · 문구 6상황 × 4관계 × 6종 = 144개 내장
   ========================================================================== */
(function () {
  'use strict';

  /* ── 1. 데이터 ─────────────────────────────────────── */

  var SITUATIONS = [
    { id: 'newyear',  label: '2027 새해',     emoji: '🎉', kicker: '2027 NEW YEAR',   theme: 0, file: '2027-newyear' },
    { id: 'birthday', label: '생일 축하',     emoji: '🎂', kicker: 'HAPPY BIRTHDAY',  theme: 3, file: 'birthday' },
    { id: 'cheer',    label: '응원·위로',     emoji: '💪', kicker: 'CHEER UP',        theme: 4, file: 'cheer-up' },
    { id: 'thanks',   label: '부모님·감사',   emoji: '🌷', kicker: 'WITH GRATITUDE', theme: 1, file: 'gratitude' },
    { id: 'wedding',  label: '결혼·기념일',   emoji: '💍', kicker: 'CONGRATULATIONS', theme: 2, file: 'anniversary' },
    { id: 'faith',    label: '신앙·축복',     emoji: '🙏', kicker: 'BLESSING',        theme: 0, file: 'blessing' }
  ];

  var RELATIONS = [
    { id: 'elder',  label: '부모님·어르신', emoji: '🌻' },
    { id: 'friend', label: '친구·지인',     emoji: '🎈' },
    { id: 'work',   label: '직장·거래처',   emoji: '💼' },
    { id: 'family', label: '가족·연인',     emoji: '❤️' }
  ];

  var THEMES = [
    { id: 'sunrise',  name: '2027 골드 선라이즈' },
    { id: 'hanji',    name: '겨울 눈밤 한지' },
    { id: 'blossom',  name: '봄날 수채화 꽃' },
    { id: 'birthday', name: '생일 샴페인 골드' },
    { id: 'mint',     name: '숲속 민트 힐링' },
    { id: 'royal',    name: '클래식 로열 네이비' }
  ];

  /* 상황 × 관계별 정성 문구 (각 6개, 총 144개) */
  var MESSAGES = {
    newyear: {
      elder: [
        '새해 복 많이 받으세요!\n2027년 한 해도 건강하시고, 웃으실 일만 가득하시길 바랍니다.',
        '지난 한 해 베풀어 주신 마음 잊지 않겠습니다.\n새해에는 더 따뜻하고 평안한 날들만 가득하시길 소망합니다.',
        '한 해가 지나고 새해가 밝았습니다.\n부디 건강 잘 챙기시고, 하시는 일마다 복 받으시길 바랍니다.',
        '2027년 새해 아침입니다.\n오래오래 건강하시고, 가정에 기쁨과 웃음이 넘치시길 기원합니다.',
        '새해에도 늘 감사한 마음 잊지 않겠습니다.\n올 한 해 몸과 마음 편안하시고, 모든 일이 형통하시길 빕니다.',
        '정미년 새해를 맞아 인사드립니다.\n따뜻한 밥 잘 챙겨 드시고, 좋은 일만 가득하시길 바랍니다.'
      ],
      friend: [
        '2027년 새해가 밝았어요!\n올 한 해도 웃는 일만 가득하길 바라요.',
        '새해 복 많이 받아~\n작년보다 더 대박 나고, 하고 싶은 거 다 해 보자!',
        '새해에는 밥 잘 챙겨 먹고, 잠도 푹 자고,\n스트레스는 반으로 줄이는 한 해 보내자.',
        '2027년, 우리 모두 멋지게 시작해 보자!\n좋은 일 있으면 제일 먼저 알려 줘.',
        '한 해 고생 많았어.\n새해에는 돈도 돈이지만 무엇보다 건강하고 행복하자.',
        '새해 첫날부터 기분 좋은 소식만 가득하길!\n올 한 해도 잘 부탁해, 친구.'
      ],
      work: [
        '2027년 새해를 맞아 감사 인사드립니다.\n올 한 해에도 변함없는 신뢰와 협력 부탁드립니다.',
        '새해 복 많이 받으시길 바랍니다.\n2027년에도 성원에 보답하며 좋은 성과로 찾아뵙겠습니다.',
        '지난 한 해 보여 주신 성원에 깊이 감사드립니다.\n새해에는 하시는 일마다 번창하시길 기원합니다.',
        '2027년 새해 아침입니다.\n함께하시는 모든 분의 건승과 행복을 빕니다.',
        '새해를 맞아 따뜻한 덕담을 전합니다.\n지난 한 해 함께해 주셔서 감사드리며, 2027년에는 더 나은 결실 맺으시길 바랍니다.',
        '한 해 동안의 신뢰에 감사드립니다.\n새해에도 어김없이 최선을 다해 찾아뵙겠습니다. 새해 복 많이 받으십시오.'
      ],
      family: [
        '다정한 우리 가족, 2027년 새해도 함께라서 든든해.\n올 한 해 모두 건강하고 행복하자.',
        '2027년도 우리, 함께 웃고 함께 힘내자.\n새해 복 많이 받고 사랑해.',
        '당신이 있어서 지난 한 해가 참 따뜻했어.\n새해에도 손 꼭 잡고 예쁜 추억 많이 만들자.',
        '한 해 동안 고생 많았어.\n새해에는 우리 모두 더 자주 웃고, 더 자주 모이자.',
        '우리 집에 새해 복 가득 채우자!\n올 한 해는 작년보다 더 즐겁고 더 건강하게.',
        '새해가 밝았어. 항상 내 편이 되어 줘서 고마워.\n2027년에도 우리 가족 모두 평안하길 바라.'
      ]
    },
    birthday: {
      elder: [
        '생신을 진심으로 축하드립니다.\n늘 건강하시고, 웃으실 일만 가득하시길 바랍니다.',
        '생신 축하드려요!\n한 살 더 드셔도 젊게, 오래오래 건강하세요.',
        '생신을 맞아 감사한 마음을 전합니다.\n하시는 일마다 복이 가득하고, 항상 평안하시길 바랍니다.',
        '오늘 생신날, 맛있는 것도 많이 드시고\n사랑하는 분들과 행복한 하루 보내세요.',
        '생신 축하드립니다!\n지금처럼 밝고 따뜻한 웃음, 오래오래 이어 가시길 바랍니다.',
        '생신을 축하드리며, 늘 베풀어 주신 은혜에 감사드립니다.\n건강하고 행복한 한 해 보내세요.'
      ],
      friend: [
        '생일 축하해!\n오늘만큼은 네가 주인공이야. 맛있는 거 많이 먹고 신나게 놀자.',
        'Happy Birthday! 생일 축하해!\n올 한 해는 네가 원하는 거 다 이루어지는 해가 되길.',
        '생일 축하해~\n한 살 더 먹어도 동안이고, 돈도 더 많이 벌자!',
        '우리 인연 첫날부터 지금까지, 생일 축하해.\n올해도 아프지 말고 좋은 일만 가득하길.',
        '생일 축하한다, 친구!\n새해에는 웃음과 행운이 늘 함께하길 바라.',
        '존재 자체가 선물인 사람, 생일 축하해!\n오늘 하루는 마음 가는 대로 다 해.'
      ],
      work: [
        '생일을 축하드립니다.\n늘 건승하시고, 하시는 일마다 좋은 결실 맺으시길 빕니다.',
        '생일을 축하드립니다.\n새로운 한 해에도 하시는 일마다 좋은 성과가 가득하시길 바랍니다.',
        '생일을 맞으신 것을 진심으로 축하드립니다.\n항상 건강하시고 번창하시길 기원합니다.',
        '생일 축하의 마음을 담아 짧게 인사드립니다.\n앞날에 좋은 일만 가득하시길 바랍니다.',
        '생신을 축하드립니다.\n평소 베풀어 주신 신뢰에 감사드리며, 건승을 빕니다.',
        '함께 일하며 참 많이 배웠습니다.\n생일을 진심으로 축하드리며, 한 해 동안 큰 성과와 행운이 함께하시길 빕니다.'
      ],
      family: [
        '생일 축하해!\n우리 가족의 가장 큰 기쁨이자 선물이야. 오늘 하루 가장 행복하게.',
        '생일 축하해, 사랑하는 우리 가족!\n올 한 해도 아프지 말고 우리 함께 행복하자.',
        '생일 축하해, 내 사랑!\n태어나 줘서 고마워. 만나서 정말 다행이야.',
        '생일 축하해~\n네가 또 한 살 더 크는 것도 축하하고, 우리의 추억도 하나 더 늘었네.',
        '오늘은 네 생일! 기쁜 일만 가득하길.\n항상 내 편이 되어 줘서 고마워, 사랑해.',
        '생일 축하해.\n네가 웃으면 우리 집 전체가 밝아져. 오래오래 건강하고 행복하자.'
      ]
    },
    cheer: {
      elder: [
        '요즘 마음고생 많으셨죠.\n그동안 애쓰신 만큼 좋은 일이 꼭 생길 거예요. 힘내세요.',
        '힘든 시기일수록 천천히 가셔도 괜찮습니다.\n늘 응원하고 있으니, 무리하지 말고 잘 챙겨 드세요.',
        '걱정 많으신 마음 이해합니다.\n잘 될 겁니다. 좋은 일은 조금 늦게 온다고 하잖아요.',
        '오늘 하루도 수고 많으셨어요.\n따뜻한 차 한 잔 드시며 잠시 쉬어 가세요.',
        '누구보다 열심히 사시는 거 알고 있습니다.\n결실의 때가 곧 올 거예요. 건강 잘 챙기세요.',
        '힘들면 기대셔도 됩니다.\n언제나 변함없이 응원할게요. 힘내세요!'
      ],
      friend: [
        '힘들 땐 잠깐 좀 쉬어도 돼.\n네 편은 여기 다 있어. 힘내자!',
        '요즘 힘들다고 들었어.\n잘 버티고 있는 것만으로도 충분히 대단해.',
        '괜찮아, 잘 될 거야!\n안 될 것 같아도 결국 되는 게 인생이잖아. 한잔할래?',
        '넘어져도 괜찮아. 다시 일어나면 돼.\n내가 응원단장 할게. 파이팅!',
        '네가 애쓴 시간은 누구보다 값져.\n지금은 조금 느려도 돼. 천천히 가자.',
        '오늘도 애썼어!\n세상에서 제일 멋진 사람이 될 거야. 항상 응원해.'
      ],
      work: [
        '어려운 일이 있어 마음고생 많으시리라 생각합니다.\n그동안의 노력은 반드시 결실로 돌아올 것입니다. 힘내십시오.',
        '바쁜 일정에 지치셨겠지만,\n늘 최선을 다해 주셔서 감사합니다. 건강 잘 챙기시길 바랍니다.',
        '잠시 멈춰 쉬어 가는 것도 앞으로 나아가는 방법입니다.\n좋은 결과 있으시길 응원합니다.',
        '도움이 필요하시면 언제든 말씀해 주세요.\n함께 이겨 내겠습니다. 늘 응원합니다.',
        '힘든 시기를 지나고 있는 거 잘 알고 있습니다.\n이번 일도 잘 해내실 거라 믿습니다.',
        '고생 많으셨습니다.\n지치지 않도록 체력도 잘 챙기시고, 좋은 소식 기다리겠습니다.'
      ],
      family: [
        '많이 지쳤던 거 알아.\n오늘은 푹 쉬어. 내가 옆에 있을게.',
        '잘하고 있어, 정말로.\n누가 뭐라 해도 네 편은 나야. 힘내!',
        '힘든 날에는 내가 꼭 안아 줄게.\n우리 함께면 다 이길 수 있어.',
        '괜찮아, 천천히 해도 돼.\n내가 항상 너의 편을 들어 줄게.',
        '요즘 애쓰느라 고생 많았어.\n네가 있어서 우리 집이 참 든든해.',
        '힘내자, 사랑하는 우리!\n어떤 날이 와도 우리는 함께야.'
      ]
    },
    thanks: {
      elder: [
        '항상 묵묵히 지켜봐 주시고 응원해 주셔서 감사합니다.\n그 마음 평생 잊지 않겠습니다.',
        '베풀어 주신 사랑에 비하면 아직 부족하지만,\n감사한 마음만은 누구보다 크다고 생각합니다.',
        '늘 건강하시고, 웃는 날이 더 많으시길 바랍니다.\n다시 한번 진심으로 감사드립니다.',
        '감사한 마음을 말로 다 담을 수 없습니다.\n남은 날들, 더 자주 찾아뵙고 더 많이 웃어 드리겠습니다.',
        '어려울 때마다 힘이 되어 주셔서 감사합니다.\n그 은혜, 잊지 않고 살겠습니다.',
        '귀한 가르침과 따뜻한 배려에 감사드립니다.\n오래오래 건강하세요.'
      ],
      friend: [
        '항상 내 편이 되어 줘서 진짜 고마워.\n덕분에 많이 웃었어.',
        '곁에 있어 줘서, 들어 줘서 고마워.\n다음에는 내가 더 많이 도와줄게.',
        '말 안 해도 챙겨 주는 너라서 참 든든해. 고마워!',
        '네 덕분에 힘든 날도 잘 넘길 수 있었어.\n진심으로 고맙다, 친구.',
        '고맙다는 말 평소에 잘 못 하는데,\n오늘은 해야겠어. 정말 고마워.',
        '내 인생에 네가 있어서 다행이야.\n늘 고맙고, 앞으로도 잘 부탁해.'
      ],
      work: [
        '업무에 늘 많은 도움 주셔서 감사드립니다.\n덕분에 수월하게 일을 마칠 수 있었습니다.',
        '보여 주신 신뢰와 성원에 깊이 감사드립니다.\n앞으로도 좋은 인연 이어 가면 좋겠습니다.',
        '바쁘신 중에도 시간 내 주셔서 감사합니다.\n배려에 정말 감사드립니다.',
        '함께 일할 수 있어서 감사한 한 해였습니다.\n덕분에 많이 배웠습니다.',
        '귀한 조언과 도움에 감사드립니다.\n은혜 잊지 않겠습니다.',
        '늘 세심하게 챙겨 주셔서 감사합니다.\n앞으로도 잘 부탁드립니다.'
      ],
      family: [
        '우리 가족이 되어 줘서, 늘 곁에 있어 줘서 고마워.\n사랑해.',
        '당신의 희생과 사랑 잊지 않을게.\n고맙고 또 고마워요.',
        '항상 나의 가장 큰 힘이 되어 줘서 고마워.\n평생 보답하며 살게.',
        '우리 집이 따뜻한 건 가족 덕분이야.\n진심으로 고맙고 사랑해.',
        '맛있는 밥, 따뜻한 말, 늘 곁에 있어 줘서 고마워.',
        '함께해 준 하루하루가 고마워요.\n남은 날들도 사이좋게 함께해요.'
      ]
    },
    wedding: {
      elder: [
        '결혼을 진심으로 축하드립니다!\n두 분의 앞날에 기쁨과 평안이 가득하시길 바랍니다.',
        '행복한 날을 함께 나눌 수 있어 기쁩니다.\n사랑과 정으로 예쁘게 꾸려 가시길 바랍니다.',
        '기념일을 축하드립니다.\n세월이 지나도 처음 마음 그대로, 오래오래 행복하세요.',
        '고귀한 결혼을 맞아 축하의 인사를 드립니다.\n댁내에 항상 기쁨과 평화가 가득하시길 기원합니다.',
        '함께 걸어온 세월이 참 아름답습니다.\n기념일을 축하드리며, 늘 건강하시길 빕니다.',
        '두 분이 함께하는 모습이 참 보기 좋습니다.\n결혼을 축하드리고, 행복만 가득하시길 바랍니다.'
      ],
      friend: [
        '결혼 진심으로 축하해!\n두 사람이 함께니까 앞으로는 더 든든할 거야. 행복하자!',
        '드디어 결혼식 날이구나!\n세상에서 제일 예쁜 신부, 제일 멋진 신랑이 되는 거 축하해.',
        '기념일 축하해~\n매년 오늘만큼은 서로에게 제일 다정해지기!',
        '결혼을 축하한다!\n술은 적당히, 사랑은 듬뿍. 오래오래 행복하게 살아.',
        '우리 결혼하는 거 축하해!\n두 사람의 집들이 기대되는 게 벌써부터 설렌다.',
        '기념일을 축하해. 함께한 시간이 벌써 이만큼이라니.\n앞으로도 서로가 서로에게 가장 좋은 사람이길.'
      ],
      work: [
        '결혼을 진심으로 축하드립니다.\n두 분의 앞날에 행복과 번영이 함께하시길 기원합니다.',
        '화촉을 밝히시는 것을 진심으로 축하드립니다.\n새로이 꾸리실 가정에 항상 평안이 가득하길 빕니다.',
        '기념일을 축하드립니다.\n서로 아끼고 존중하며 함께하시길 바랍니다.',
        '경사스러운 날을 맞아 축하의 마음을 전합니다.\n두 분의 미래에 좋은 일만 가득하시길.',
        '결혼을 축하드립니다.\n새 가정에 웃음과 행운이 흘러넘치길 바랍니다.',
        '함께 이룬 자리를 축하드립니다.\n앞으로의 날들도 서로 믿고 의지하며 나아가시길 바랍니다.'
      ],
      family: [
        '결혼을 진심으로 축하해!\n우리 가족이 된 걸 환영해. 앞으로 사이좋게 잘 지내자.',
        '기념일 축하해!\n너와 함께할 수 있어서 정말 행복해. 오래오래 곁에 있을게.',
        '결혼하는 너의 모습이 정말 행복해 보여.\n세상에서 제일 멋진 부부가 될 거야.',
        '우리 둘의 기념일, 함께할 수 있어서 고마워.\n내년에도, 그다음 해에도 지금처럼 사랑하자.',
        '한 집에서 함께하는 날들이 새로워서 좋아.\n우리 가족이 되어 줘서 고마워.',
        '함께 만든 가정이 참 따뜻해.\n기념일을 축하하고, 늘 서로에게 최고의 편이 되어 주자.'
      ]
    },
    faith: {
      elder: [
        '2027년에도 주님의 크신 은혜와 평강이 가득하시길 기도드립니다.',
        '새해에는 몸과 마음이 건강하시고,\n하시는 모든 일에 하나님의 복이 함께하시길 빕니다.',
        '주님 안에서 늘 평안하시고,\n그 사랑을 넉넉히 누리시는 한 해 되시길 바랍니다.',
        '믿음의 길을 묵묵히 걸어오신 것 감사하게 생각합니다.\n주님의 위로와 회복이 머무시길 기도합니다.',
        '새해에는 기도 응답의 기쁨이 가득하시길\n마음 다해 축복합니다.',
        '늘 지켜 주시는 주님께 감사드리며,\n2027년도 기대와 소망이 넘치는 해 되시길 바랍니다.'
      ],
      friend: [
        '새해에는 하나님의 크신 사랑과 평강이 넉넉히 임하길 바라!',
        '올 한 해, 기도하는 대로, 마음속 소원 대로 이뤄지길 빌어.',
        '하나님의 은혜가 네 하루하루 가득하길 기도할게!',
        '지칠 때마다 주님이 주시는 힘으로 넉넉히 이겨 내길!',
        '2027년에도 변함없는 사랑으로 함께 걸어가자. 축복해!',
        '네가 가는 모든 곳에 평안과 복이 함께하길 바라. 힘내!'
      ],
      work: [
        '새해 복 많이 받으시길 바랍니다.\n하시는 사업과 일에 주님의 은혜와 형통함이 함께하시길 기원합니다.',
        '귀하와 귀하의 가정, 그리고 하시는 일에\n하나님의 평강과 번영이 가득하시길 기원합니다.',
        '2027년에는 더욱 큰 은혜와 축복이 함께하시길 빕니다.\n새해 복 많이 받으십시오.',
        '평안하시길 바랍니다.\n주님의 사랑 안에서 이 한 해가 복되고 형통하시길 기원합니다.',
        '한 해 동안 베풀어 주신 사랑에 감사드립니다.\n새해에는 하시는 일마다 승리하시길 빕니다.',
        '은혜 가득한 한 해 보내시길 바랍니다.\n늘 건강하시고, 가정에 평안이 가득하시길.'
      ],
      family: [
        '우리 가족 모두 주님의 은혜 안에서 건강하고 행복하자.\n사랑해.',
        '2027년 우리 집은 기쁨과 평강이 넘치는 집이 되길.\n하나님이 우리를 지켜 주실 거야.',
        '언제나 함께해 주시는 주님께 감사드리고,\n우리 가족의 한 해를 축복해.',
        '힘들 때도 주님이 함께하시니 두려워하지 말자.\n사랑하는 우리 가족, 올 한 해도 평안하길.',
        '오늘 하루도 감사해. 우리 가족 모두를 축복해.\n주님의 사랑이 우리 집 가득하길.',
        '새해에는 우리 가족 모두 건강하고,\n서로 더 사랑하며 살아가자. 축복해!'
      ]
    }
  };

  /* 테마별 글자 색 설정 */
  var PALETTES = {
    sunrise:  { kicker: '#ffd77a', to: '#ffe4a1', body: '#fff8e8', from: '#f3cf86', wm: 'rgba(255,240,210,.55)', divider: 'rgba(233,192,106,.8)', shadow: true },
    hanji:    { kicker: '#9a7334', to: '#6b4a1e', body: '#33261a', from: '#6b4a1e', wm: 'rgba(92,66,30,.55)',  divider: 'rgba(176,138,62,.85)', shadow: false },
    blossom:  { kicker: '#c65f4c', to: '#9b4a3d', body: '#3f2a27', from: '#9b4a3d', wm: 'rgba(110,70,60,.5)',  divider: 'rgba(224,134,114,.9)', shadow: false },
    birthday: { kicker: '#4a2f0c', to: '#7a521a', body: '#33261a', from: '#7a521a', wm: 'rgba(90,62,25,.5)',  divider: 'rgba(199,155,69,.9)', shadow: false },
    mint:     { kicker: '#3a7a62', to: '#2c5d4b', body: '#1c3a30', from: '#2c5d4b', wm: 'rgba(30,70,58,.5)',  divider: 'rgba(110,165,142,.9)', shadow: false },
    royal:    { kicker: '#d9b96a', to: '#ecd28f', body: '#f7f1e3', from: '#d9b96a', wm: 'rgba(240,230,210,.5)', divider: 'rgba(200,166,92,.85)', shadow: true }
  };

  /* 카드 레이아웃 상수 (1080×1080) */
  var L = {
    kicker: 166,
    to: 254,
    bodyTopName: 304,
    bodyTopNoName: 246,
    bodyBottom: 792,
    divider: 836,
    from: 894,
    wm: 1016
  };

  var SANS = '"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic","Noto Sans CJK KR",sans-serif';
  var SERIF = '"Noto Serif KR","Nanum Myeongjo","Noto Serif CJK KR","Apple SD Gothic Neo",serif';

  var CARD_URL = 'https://doyulfather.github.io/card/';
  var KMONG_SONG = 'https://kmong.com/gig/967505';
  var KMONG_SHORTS = 'https://kmong.com/gig/977071';
  var OX_GAME = 'https://doyulfather.github.io/bible-speed-ox/';
  var YT_1HOUR = 'https://youtu.be/E7a8UXGFWtA';

  /* ── 2. 상태 & DOM ─────────────────────────────────── */

  var state = {
    situation: 'newyear',
    relation: 'friend',
    theme: 0,
    themeManual: false,
    font: 'serif',
    recipient: '',
    sender: '',
    msgIndex: 0,
    body: MESSAGES.newyear.friend[0],
    lastTruncated: false
  };

  var $ = function (id) { return document.getElementById(id); };
  var canvas = $('cardCanvas');
  var ctx = canvas.getContext('2d');
  var tabsEl = $('tabs');
  var relationsEl = $('relations');
  var themesEl = $('themes');
  var recipientEl = $('recipient');
  var senderEl = $('sender');
  var msgText = $('msgText');
  var msgNote = $('msgNote');
  var rerollBtn = $('rerollBtn');
  var saveBtn = $('saveBtn');
  var copyBtn = $('copyBtn');
  var shareBtn = $('shareBtn');
  var saveHelpBtn = $('saveHelpBtn');
  var toastEl = $('toast');
  var ctaTitle = $('cta-title');
  var modalEl = $('saveModal');
  var modalImg = $('modalImg');
  var modalClose = $('modalClose');
  var fontBtns = Array.prototype.slice.call(document.querySelectorAll('[data-font]'));

  /* ── 3. 작은 유틸 ──────────────────────────────────── */

  var msgCount = 0;
  Object.keys(MESSAGES).forEach(function (s) {
    Object.keys(MESSAGES[s]).forEach(function (r) { msgCount += MESSAGES[s][r].length; });
  });
  var msgCountEl = $('msgCount');
  if (msgCountEl) msgCountEl.textContent = String(msgCount);

  function findSituation(id) {
    for (var i = 0; i < SITUATIONS.length; i++) if (SITUATIONS[i].id === id) return SITUATIONS[i];
    return SITUATIONS[0];
  }

  /* 받침(조사) 문제 없는 안전한 호칭: '민수님', '어머니', '김부장님' */
  function honorific(raw) {
    var n = String(raw || '').replace(/\s+/g, ' ').trim();
    if (!n) return '';
    if (/(님|씨|께)$/.test(n)) return n;
    if (/(어머니|아버지|할머니|할아버지|외할머니|외할아버지|엄마|아빠|부모님|형|누나|오빠|언니|삼촌|이모|고모)$/.test(n)) return n;
    if (/(야|아)$/.test(n)) return n;
    return n + '님';
  }

  function namePrefix() {
    var h = honorific(state.recipient);
    return h ? h + ', ' : '';
  }

  function fullText() {
    return (namePrefix() + state.body).replace(/\s+$/, '');
  }

  function byId(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return list[0];
  }

  /* ── 4. Canvas 그리기 도우미 ───────────────────────── */

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function rr(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  function frame(c, color, alpha, lw, inset, radius) {
    c.save();
    c.globalAlpha = alpha;
    c.strokeStyle = color;
    c.lineWidth = lw;
    rr(c, inset, inset, 1080 - inset * 2, 1080 - inset * 2, radius || 30);
    c.stroke();
    c.restore();
  }

  function diamond(c, cx, cy, r, color, alpha) {
    c.save();
    c.globalAlpha = alpha == null ? 1 : alpha;
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(cx, cy - r); c.lineTo(cx + r, cy); c.lineTo(cx, cy + r); c.lineTo(cx - r, cy);
    c.closePath(); c.fill();
    c.restore();
  }

  function sparkle(c, cx, cy, r, color, alpha) {
    c.save();
    c.globalAlpha = alpha == null ? 1 : alpha;
    c.fillStyle = color;
    c.beginPath();
    for (var i = 0; i < 8; i++) {
      var ang = -Math.PI / 2 + i * Math.PI / 4;
      var rad = (i % 2 === 0) ? r : r * 0.3;
      var x = cx + Math.cos(ang) * rad, y = cy + Math.sin(ang) * rad;
      if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
    }
    c.closePath(); c.fill();
    c.restore();
  }

  /* 자간 넣은 가운데 정렬 글자 (ctx.letterSpacing 미지원 브라우저 대비) */
  function spaced(c, text, cx, y, spacing) {
    var chars = Array.from(String(text));
    var total = 0, ws = [], i;
    for (i = 0; i < chars.length; i++) { var w = c.measureText(chars[i]).width; ws.push(w); total += w; }
    total += spacing * Math.max(0, chars.length - 1);
    var x = cx - total / 2;
    var prevAlign = c.textAlign;
    c.textAlign = 'left';
    for (i = 0; i < chars.length; i++) { c.fillText(chars[i], x, y); x += ws[i] + spacing; }
    c.textAlign = prevAlign;
  }

  function snowflake(c, x, y, r, alpha) {
    c.save();
    c.translate(x, y);
    c.strokeStyle = '#ffffff';
    c.lineCap = 'round';
    c.globalAlpha = alpha;
    for (var i = 0; i < 6; i++) {
      c.rotate(Math.PI / 3);
      c.lineWidth = Math.max(1.3, r * 0.12);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -r); c.stroke();
      for (var k = 0; k < 2; k++) {
        var s = k === 0 ? 0.56 : 0.82;
        c.beginPath();
        c.moveTo(0, -r * s); c.lineTo(r * 0.22, -r * s - r * 0.2);
        c.moveTo(0, -r * s); c.lineTo(-r * 0.22, -r * s - r * 0.2);
        c.stroke();
      }
    }
    c.restore();
  }

  function flower(c, x, y, r, petal, center, alpha, petals) {
    c.save();
    c.translate(x, y);
    c.globalAlpha = alpha == null ? 1 : alpha;
    var n = petals || 5;
    for (var i = 0; i < n; i++) {
      c.save();
      c.rotate(i * Math.PI * 2 / n);
      c.fillStyle = petal;
      c.beginPath();
      c.ellipse(0, -r * 0.62, r * 0.42, r * 0.62, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
    c.fillStyle = center;
    c.beginPath(); c.arc(0, 0, r * 0.26, 0, Math.PI * 2); c.fill();
    c.restore();
  }

  function leaf(c, x, y, len, angle, color, alpha) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.globalAlpha = alpha == null ? 0.8 : alpha;
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(len * 0.5, -len * 0.34, len, 0);
    c.quadraticCurveTo(len * 0.5, len * 0.34, 0, 0);
    c.fill();
    c.restore();
  }

  /* ── 5. 테마 6종 배경 ──────────────────────────────── */

  function drawSunrise(c) {
    var g = c.createLinearGradient(0, 0, 0, 1080);
    g.addColorStop(0, '#050b1e');
    g.addColorStop(.4, '#0c1b3e');
    g.addColorStop(.68, '#1b3367');
    g.addColorStop(.84, '#3a3460');
    g.addColorStop(1, '#0a1228');
    c.fillStyle = g; c.fillRect(0, 0, 1080, 1080);

    /* 별 */
    var rnd = mulberry32(2027);
    for (var i = 0; i < 95; i++) {
      var x = rnd() * 1080, y = rnd() * 520, r = 0.6 + rnd() * 1.7;
      c.globalAlpha = 0.16 + rnd() * 0.55;
      c.fillStyle = '#ffeab5';
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    }
    c.globalAlpha = 1;

    /* 해돋이 글로우 */
    var rg = c.createRadialGradient(540, 1006, 20, 540, 1006, 660);
    rg.addColorStop(0, 'rgba(255,224,146,.95)');
    rg.addColorStop(.2, 'rgba(255,176,74,.6)');
    rg.addColorStop(.55, 'rgba(255,138,58,.22)');
    rg.addColorStop(1, 'rgba(255,120,40,0)');
    c.fillStyle = rg; c.fillRect(0, 0, 1080, 1080);

    /* 햇살 */
    c.save();
    c.beginPath(); c.rect(0, 0, 1080, 1006); c.clip();
    for (var k = 0; k < 28; k++) {
      var a = Math.PI + (k + 0.5) / 28 * Math.PI;
      c.beginPath();
      c.moveTo(540, 1006);
      c.lineTo(540 + Math.cos(a) * 1500, 1006 + Math.sin(a) * 1500);
      c.closePath();
      c.fillStyle = 'rgba(255,214,130,' + (0.03 + (k % 3) * 0.02) + ')';
      c.fill();
    }
    c.restore();

    /* 해 (반원) */
    var dg = c.createLinearGradient(0, 910, 0, 1006);
    dg.addColorStop(0, '#fff7d6');
    dg.addColorStop(.6, '#ffd778');
    dg.addColorStop(1, '#ffab45');
    c.save();
    c.beginPath(); c.arc(540, 1006, 92, Math.PI, 2 * Math.PI); c.closePath();
    c.fillStyle = dg; c.fill();
    c.restore();

    /* 언덕 실루엣 */
    c.beginPath();
    c.moveTo(0, 1080); c.lineTo(0, 976);
    c.bezierCurveTo(200, 918, 360, 938, 540, 962);
    c.bezierCurveTo(720, 986, 870, 920, 1080, 966);
    c.lineTo(1080, 1080); c.closePath();
    var hg = c.createLinearGradient(0, 920, 0, 1080);
    hg.addColorStop(0, '#0a1634'); hg.addColorStop(1, '#04081a');
    c.fillStyle = hg; c.fill();

    c.save();
    c.strokeStyle = 'rgba(255,206,120,.42)'; c.lineWidth = 2;
    c.beginPath();
    c.moveTo(0, 976);
    c.bezierCurveTo(200, 918, 360, 938, 540, 962);
    c.bezierCurveTo(720, 986, 870, 920, 1080, 966);
    c.stroke();
    c.restore();

    frame(c, '#e9c06a', .8, 2.5, 30, 34);
    frame(c, '#e9c06a', .3, 1.2, 48, 24);
    var corners = [[30, 30], [1050, 30], [30, 1050], [1050, 1050]];
    for (var j = 0; j < corners.length; j++) diamond(c, corners[j][0], corners[j][1], 7, '#ffd98a', .9);
    sparkle(c, 540, 86, 10, '#ffe4a1', .9);
  }

  function drawHanji(c) {
    var g = c.createLinearGradient(0, 0, 1080, 1080);
    g.addColorStop(0, '#faf1df');
    g.addColorStop(.55, '#f2e4c9');
    g.addColorStop(1, '#e9d6b2');
    c.fillStyle = g; c.fillRect(0, 0, 1080, 1080);

    /* 한지 섬유 결 */
    var rnd = mulberry32(1207);
    for (var i = 0; i < 420; i++) {
      var x = rnd() * 1080, y = rnd() * 1080, len = 8 + rnd() * 26, ang = rnd() * Math.PI * 2;
      c.strokeStyle = 'rgba(150,112,58,' + (0.03 + rnd() * 0.07) + ')';
      c.lineWidth = 0.8 + rnd() * 1.2;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len); c.stroke();
    }

    /* 따뜻한 비네트 */
    var vg = c.createRadialGradient(540, 540, 260, 540, 540, 800);
    vg.addColorStop(0, 'rgba(255,250,235,0)');
    vg.addColorStop(1, 'rgba(160,120,60,.22)');
    c.fillStyle = vg; c.fillRect(0, 0, 1080, 1080);

    /* 눈송이 보케 */
    var rnd2 = mulberry32(77);
    for (var b = 0; b < 26; b++) {
      var bx = rnd2() * 1080;
      var by = rnd2() < .5 ? rnd2() * 230 : 820 + rnd2() * 240;
      var br = 4 + rnd2() * 16;
      c.fillStyle = 'rgba(255,255,255,' + (0.25 + rnd2() * 0.4) + ')';
      c.beginPath(); c.arc(bx, by, br, 0, Math.PI * 2); c.fill();
    }

    /* 테두리 눈결정 */
    var flakes = [
      [120, 300, 18, .55], [962, 262, 22, .5], [88, 760, 16, .45], [996, 720, 20, .5],
      [222, 150, 15, .5], [858, 120, 17, .5], [160, 962, 15, .45], [930, 952, 18, .45],
      [540, 88, 14, .45], [72, 520, 13, .4], [1010, 520, 14, .42], [300, 1012, 12, .4], [800, 1012, 13, .4]
    ];
    for (var f = 0; f < flakes.length; f++) snowflake(c, flakes[f][0], flakes[f][1], flakes[f][2], flakes[f][3]);

    /* 아래쪽 눈더미 */
    c.save();
    c.fillStyle = 'rgba(255,255,255,.42)';
    c.beginPath();
    c.moveTo(0, 1080); c.lineTo(0, 1016);
    c.bezierCurveTo(180, 986, 360, 1026, 540, 1010);
    c.bezierCurveTo(720, 994, 900, 1032, 1080, 1004);
    c.lineTo(1080, 1080); c.closePath(); c.fill();
    c.restore();

    /* 금박 테두리 */
    frame(c, '#b08a3e', .85, 3, 30, 34);
    frame(c, '#b08a3e', .45, 1.2, 48, 24);
    var corners = [[30, 30], [1050, 30], [30, 1050], [1050, 1050]];
    for (var j = 0; j < corners.length; j++) diamond(c, corners[j][0], corners[j][1], 8, '#b08a3e', .9);
    sparkle(c, 540, 86, 11, '#b08a3e', .7);
  }

  function drawBlossom(c) {
    var g = c.createLinearGradient(0, 0, 1080, 1080);
    g.addColorStop(0, '#fffaf3');
    g.addColorStop(.6, '#fff0e6');
    g.addColorStop(1, '#ffe4d8');
    c.fillStyle = g; c.fillRect(0, 0, 1080, 1080);

    /* 수채화 번짐 */
    var blobs = [
      [120, 80, 420, 'rgba(255,150,132,.36)'],
      [1010, 140, 440, 'rgba(255,190,150,.42)'],
      [60, 1010, 460, 'rgba(255,176,186,.34)'],
      [1000, 960, 420, 'rgba(255,142,128,.3)'],
      [540, 540, 520, 'rgba(255,246,236,.5)']
    ];
    for (var i = 0; i < blobs.length; i++) {
      var b = blobs[i];
      var rg = c.createRadialGradient(b[0], b[1], 0, b[0], b[1], b[2]);
      rg.addColorStop(0, b[3]);
      rg.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = rg; c.fillRect(0, 0, 1080, 1080);
    }

    /* 흩날리는 꽃잎 */
    var rnd = mulberry32(303);
    for (var p = 0; p < 42; p++) {
      var x = rnd() * 1080, y = rnd() * 1080;
      if (x > 150 && x < 930 && y > 230 && y < 820) continue;
      c.save();
      c.translate(x, y);
      c.rotate(rnd() * Math.PI * 2);
      c.fillStyle = 'rgba(244,138,124,' + (0.25 + rnd() * 0.35) + ')';
      c.beginPath();
      c.ellipse(0, 0, 4 + rnd() * 7, 2 + rnd() * 3.5, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    /* 모서리 꽃과 잎 */
    flower(c, 940, 150, 78, '#f79d92', '#ffd88a', .95, 5);
    flower(c, 1016, 232, 40, '#ffc2b4', '#ffd88a', .9, 5);
    flower(c, 132, 132, 58, '#ffb3a4', '#ffe09a', .9, 5);
    flower(c, 126, 962, 72, '#f79d92', '#ffd88a', .95, 5);
    flower(c, 212, 1012, 36, '#ffc2b4', '#ffd88a', .9, 5);
    flower(c, 964, 936, 56, '#ffb3a4', '#ffe09a', .9, 5);
    flower(c, 868, 1004, 30, '#f79d92', '#ffd88a', .85, 5);
    flower(c, 62, 302, 22, '#ffffff', '#ffd88a', .85, 5);
    flower(c, 1024, 522, 24, '#ffffff', '#ffd88a', .85, 5);
    flower(c, 70, 720, 20, '#ffffff', '#ffd88a', .8, 5);
    leaf(c, 900, 212, 70, -0.9, '#93bf95', .75);
    leaf(c, 990, 190, 60, -0.2, '#93bf95', .7);
    leaf(c, 190, 928, 66, 2.4, '#93bf95', .7);
    leaf(c, 96, 1000, 60, 1.9, '#93bf95', .7);
    leaf(c, 990, 970, 54, .5, '#93bf95', .65);

    frame(c, '#e08672', .55, 2, 30, 34);
    frame(c, '#e08672', .25, 1, 48, 24);
  }

  function drawRibbon(c, cx, cy, hw, hh) {
    c.save();
    /* 리본 꼬리 */
    c.fillStyle = '#c99a3d';
    c.beginPath();
    c.moveTo(cx - hw + 8, cy - hh + 10);
    c.lineTo(cx - hw - 58, cy - hh + 10);
    c.lineTo(cx - hw - 36, cy);
    c.lineTo(cx - hw - 58, cy + hh + 10);
    c.lineTo(cx - hw + 8, cy + hh + 10);
    c.closePath(); c.fill();
    c.beginPath();
    c.moveTo(cx + hw - 8, cy - hh + 10);
    c.lineTo(cx + hw + 58, cy - hh + 10);
    c.lineTo(cx + hw + 36, cy);
    c.lineTo(cx + hw + 58, cy + hh + 10);
    c.lineTo(cx + hw - 8, cy + hh + 10);
    c.closePath(); c.fill();
    /* 접힘 그림자 */
    c.fillStyle = 'rgba(120,80,20,.32)';
    c.beginPath();
    c.moveTo(cx - hw + 8, cy + hh - 6); c.lineTo(cx - hw + 8, cy + hh + 10); c.lineTo(cx - hw - 10, cy + hh + 10); c.closePath(); c.fill();
    c.beginPath();
    c.moveTo(cx + hw - 8, cy + hh - 6); c.lineTo(cx + hw - 8, cy + hh + 10); c.lineTo(cx + hw + 10, cy + hh + 10); c.closePath(); c.fill();
    /* 가운데 띠 */
    var bg = c.createLinearGradient(0, cy - hh, 0, cy + hh);
    bg.addColorStop(0, '#fbe39a');
    bg.addColorStop(.5, '#efc25a');
    bg.addColorStop(1, '#d9a53c');
    c.fillStyle = bg;
    rr(c, cx - hw, cy - hh, hw * 2, hh * 2, 18);
    c.fill();
    c.strokeStyle = 'rgba(120,80,20,.35)';
    c.lineWidth = 2;
    c.stroke();
    c.restore();
  }

  function drawBirthday(c) {
    var g = c.createLinearGradient(0, 0, 0, 1080);
    g.addColorStop(0, '#fffbf2');
    g.addColorStop(.55, '#fdf1d8');
    g.addColorStop(1, '#f6e2ba');
    c.fillStyle = g; c.fillRect(0, 0, 1080, 1080);

    var rg = c.createRadialGradient(540, 120, 20, 540, 120, 720);
    rg.addColorStop(0, 'rgba(255,214,120,.5)');
    rg.addColorStop(1, 'rgba(255,214,120,0)');
    c.fillStyle = rg; c.fillRect(0, 0, 1080, 1080);

    /* 샴페인 골드 컨페티 (가운데 글자 영역은 비움) */
    var rnd = mulberry32(404);
    var cols = ['#e8b64a', '#f1cf78', '#e6776a', '#84b8aa', '#d9a441', '#f0a6b5'];
    var placed = 0, guard = 0;
    while (placed < 120 && guard < 4000) {
      guard++;
      var x = rnd() * 1080, y = rnd() * 1080;
      if (x > 130 && x < 950 && y > 236 && y < 800) continue;
      var col = cols[Math.floor(rnd() * cols.length)];
      var kind = rnd(), s = 5 + rnd() * 9;
      c.save();
      c.translate(x, y);
      c.rotate(rnd() * Math.PI * 2);
      c.globalAlpha = 0.45 + rnd() * 0.45;
      c.fillStyle = col;
      if (kind < .45) {
        c.fillRect(-s / 2, -s / 4, s, s / 2);
      } else if (kind < .8) {
        c.beginPath(); c.arc(0, 0, s / 2.4, 0, Math.PI * 2); c.fill();
      } else {
        c.beginPath(); c.moveTo(0, -s / 2); c.lineTo(s / 2, s / 2); c.lineTo(-s / 2, s / 2); c.closePath(); c.fill();
      }
      c.restore();
      placed++;
    }
    c.globalAlpha = 1;

    /* 축하 리본 (키커가 그 안에 들어감) */
    drawRibbon(c, 540, L.kicker, 300, 46);

    frame(c, '#c79b45', .85, 3, 30, 34);
    frame(c, '#c79b45', .4, 1.2, 48, 24);
    var corners = [[30, 30], [1050, 30], [30, 1050], [1050, 1050]];
    for (var j = 0; j < corners.length; j++) diamond(c, corners[j][0], corners[j][1], 8, '#c79b45', .9);
  }

  function drawMint(c) {
    var g = c.createLinearGradient(0, 0, 0, 1080);
    g.addColorStop(0, '#f4fbf6');
    g.addColorStop(.5, '#e2f2e8');
    g.addColorStop(1, '#c8e3d3');
    c.fillStyle = g; c.fillRect(0, 0, 1080, 1080);

    /* 햇살 레이어 */
    c.save();
    var beams = [[-40, 300, 170, .22], [360, 620, 150, .16], [680, 900, 180, .12]];
    for (var i = 0; i < beams.length; i++) {
      var bx = beams[i][0], ex = beams[i][1], bw = beams[i][2], ba = beams[i][3];
      var bg = c.createLinearGradient(bx, 0, ex, 700);
      bg.addColorStop(0, 'rgba(255,255,255,' + ba + ')');
      bg.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = bg;
      c.beginPath();
      c.moveTo(bx, 0); c.lineTo(bx + bw, 0);
      c.lineTo(ex + bw + 280, 760); c.lineTo(ex + 280, 760);
      c.closePath(); c.fill();
    }
    c.restore();

    var rg = c.createRadialGradient(880, 120, 10, 880, 120, 520);
    rg.addColorStop(0, 'rgba(255,250,220,.55)');
    rg.addColorStop(1, 'rgba(255,250,220,0)');
    c.fillStyle = rg; c.fillRect(0, 0, 1080, 1080);

    /* 언덕 레이어 */
    c.save();
    c.fillStyle = 'rgba(151,196,172,.55)';
    c.beginPath();
    c.moveTo(0, 1080); c.lineTo(0, 1052);
    c.bezierCurveTo(240, 1022, 420, 1056, 640, 1048);
    c.bezierCurveTo(820, 1040, 940, 1062, 1080, 1050);
    c.lineTo(1080, 1080); c.closePath(); c.fill();
    c.restore();
    c.save();
    c.fillStyle = 'rgba(94,146,120,.42)';
    c.beginPath();
    c.moveTo(0, 1080); c.lineTo(0, 1070);
    c.bezierCurveTo(260, 1054, 500, 1076, 760, 1066);
    c.bezierCurveTo(900, 1060, 1000, 1074, 1080, 1068);
    c.lineTo(1080, 1080); c.closePath(); c.fill();
    c.restore();

    /* 잎 장식 */
    leaf(c, 960, 120, 130, -2.4, '#4f8a6f', .8);
    leaf(c, 1000, 190, 100, -1.6, '#6ea58e', .7);
    leaf(c, 1040, 130, 90, -2.9, '#86b8a0', .65);
    leaf(c, 120, 980, 130, -.9, '#4f8a6f', .8);
    leaf(c, 80, 900, 100, -.2, '#6ea58e', .7);
    leaf(c, 190, 1020, 90, -.6, '#86b8a0', .65);

    var rnd = mulberry32(505);
    for (var d = 0; d < 26; d++) {
      var dx = rnd() * 1080, dy = rnd() * 1080;
      if (dx > 120 && dx < 960 && dy > 230 && dy < 820) continue;
      c.fillStyle = 'rgba(255,255,255,' + (0.3 + rnd() * 0.4) + ')';
      c.beginPath(); c.arc(dx, dy, 2 + rnd() * 5, 0, Math.PI * 2); c.fill();
    }

    frame(c, '#5d907a', .5, 2.2, 30, 34);
    frame(c, '#5d907a', .22, 1, 48, 24);
  }

  function drawRoyal(c) {
    var g = c.createLinearGradient(0, 0, 1080, 1080);
    g.addColorStop(0, '#081226');
    g.addColorStop(.55, '#0e2146');
    g.addColorStop(1, '#0a1734');
    c.fillStyle = g; c.fillRect(0, 0, 1080, 1080);

    c.save();
    c.strokeStyle = 'rgba(255,255,255,.035)';
    c.lineWidth = 1;
    for (var d = -1080; d < 1080; d += 26) {
      c.beginPath(); c.moveTo(d, 0); c.lineTo(d + 1080, 1080); c.stroke();
    }
    c.restore();

    var rg = c.createRadialGradient(540, 0, 10, 540, 0, 720);
    rg.addColorStop(0, 'rgba(120,160,255,.16)');
    rg.addColorStop(1, 'rgba(120,160,255,0)');
    c.fillStyle = rg; c.fillRect(0, 0, 1080, 1080);

    /* 금색 모서리 브래킷 */
    c.save();
    c.strokeStyle = '#c8a65c';
    c.lineWidth = 3;
    c.globalAlpha = .9;
    var m = 30, len = 110;
    var br = [[m, m, 1, 1], [1080 - m, m, -1, 1], [m, 1080 - m, 1, -1], [1080 - m, 1080 - m, -1, -1]];
    for (var b = 0; b < br.length; b++) {
      var q = br[b];
      c.beginPath();
      c.moveTo(q[0] + q[2] * len, q[1]);
      c.lineTo(q[0], q[1]);
      c.lineTo(q[0], q[1] + q[3] * len);
      c.stroke();
    }
    c.restore();

    frame(c, '#c8a65c', .9, 2.5, 30, 10);
    frame(c, '#c8a65c', .35, 1.2, 48, 6);

    diamond(c, 540, 86, 10, '#d9b96a', .95);
    c.save();
    c.strokeStyle = 'rgba(200,166,92,.6)';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(380, 86); c.lineTo(512, 86);
    c.moveTo(568, 86); c.lineTo(700, 86);
    c.stroke();
    c.restore();
  }

  var DRAW = {
    sunrise: drawSunrise,
    hanji: drawHanji,
    blossom: drawBlossom,
    birthday: drawBirthday,
    mint: drawMint,
    royal: drawRoyal
  };

  /* ── 6. 글자 줄바꿈 & 자동 크기 ─────────────────────── */

  function wrapText(c, text, maxW) {
    var paras = String(text == null ? '' : text).replace(/\r/g, '').split('\n');
    var lines = [];
    for (var pi = 0; pi < paras.length; pi++) {
      var p = paras[pi].trim();
      if (!p) { lines.push(''); continue; }
      var words = p.split(/\s+/);
      var cur = '';
      for (var wi = 0; wi < words.length; wi++) {
        var word = words[wi];
        var trial = cur ? cur + ' ' + word : word;
        if (c.measureText(trial).width <= maxW) { cur = trial; continue; }
        if (cur) { lines.push(cur); cur = ''; }
        if (c.measureText(word).width <= maxW) { cur = word; continue; }
        var chunk = '';
        var chars = Array.from(word);
        for (var ci = 0; ci < chars.length; ci++) {
          if (chunk && c.measureText(chunk + chars[ci]).width > maxW) { lines.push(chunk); chunk = chars[ci]; }
          else chunk += chars[ci];
        }
        cur = chunk;
      }
      if (cur) lines.push(cur);
    }
    /* 줄 첫머리에 마침표·느낌표 등이 오지 않게 앞 줄로 넘김 */
    for (var li = 1; li < lines.length; li++) {
      while (lines[li] && /^[.,!?~…)\]}”’」』]/.test(lines[li]) && lines[li - 1].length) {
        lines[li - 1] += lines[li].charAt(0);
        lines[li] = lines[li].slice(1).replace(/^\s+/, '');
      }
      if (!lines[li]) { lines.splice(li, 1); li--; }
    }
    return lines;
  }

  function layoutBody(c, text, weight, family, maxW, maxH) {
    var sizes = [88, 82, 76, 70, 64, 58, 52, 47, 43, 39, 35, 31, 28];
    var i, size, lh, lines;
    for (i = 0; i < sizes.length; i++) {
      size = sizes[i];
      lh = Math.round(size * 1.5);
      c.font = weight + ' ' + size + 'px ' + family;
      lines = wrapText(c, text, maxW);
      if (lines.length * lh <= maxH) return { size: size, lh: lh, lines: lines, truncated: false };
    }
    size = 28; lh = 42;
    c.font = weight + ' ' + size + 'px ' + family;
    lines = wrapText(c, text, maxW);
    var maxLines = Math.floor(maxH / lh);
    var truncated = lines.length > maxLines;
    if (truncated) {
      lines = lines.slice(0, maxLines);
      lines[maxLines - 1] = lines[maxLines - 1].replace(/\s+$/, '') + '…';
    }
    return { size: size, lh: lh, lines: lines, truncated: truncated };
  }

  /* ── 7. 카드 렌더링 ────────────────────────────────── */

  function renderCard() {
    var pal = PALETTES[THEMES[state.theme].id];
    var sit = findSituation(state.situation);
    var family = state.font === 'serif' ? SERIF : SANS;
    var weight = state.font === 'serif' ? 600 : 700;
    var weightBold = state.font === 'serif' ? 700 : 800;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, 1080, 1080);

    DRAW[THEMES[state.theme].id](ctx);

    /* 키커 */
    ctx.save();
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillStyle = pal.kicker;
    ctx.font = '800 25px ' + SANS;
    spaced(ctx, sit.kicker, 540, L.kicker, 9);
    ctx.restore();

    /* To. 받는 사람 */
    var toText = state.recipient.trim() ? ('To. ' + honorific(state.recipient)) : '';
    if (toText) {
      ctx.save();
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
      ctx.fillStyle = pal.to;
      ctx.font = weightBold + ' 46px ' + family;
      if (pal.shadow) { ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 3; }
      spaced(ctx, toText, 540, L.to, 1.5);
      ctx.restore();
    }

    /* 본문 */
    var bodyText = String(state.body || '').trim();
    ctx.save();
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillStyle = pal.body;
    var bodyTop = toText ? L.bodyTopName : L.bodyTopNoName;
    var regionH = L.bodyBottom - bodyTop;
    var layout = layoutBody(ctx, bodyText, weight, family, 850, regionH);
    state.lastTruncated = layout.truncated;
    ctx.font = weight + ' ' + layout.size + 'px ' + family;
    if (pal.shadow) { ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 3; }
    var totalH = layout.lines.length * layout.lh;
    var y = bodyTop + (regionH - totalH) / 2 + layout.lh / 2;
    for (var i = 0; i < layout.lines.length; i++) {
      if (layout.lines[i]) ctx.fillText(layout.lines[i], 540, y);
      y += layout.lh;
    }
    ctx.restore();

    /* 구분선 장식 */
    ctx.save();
    ctx.strokeStyle = pal.divider;
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(392, L.divider); ctx.lineTo(510, L.divider);
    ctx.moveTo(570, L.divider); ctx.lineTo(688, L.divider);
    ctx.stroke();
    ctx.restore();
    diamond(ctx, 540, L.divider, 8, pal.divider, 1);

    /* From. 보내는 사람 */
    var fromText = state.sender.trim() ? ('From. ' + state.sender.trim()) : '';
    if (fromText) {
      ctx.save();
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
      ctx.fillStyle = pal.from;
      ctx.font = weightBold + ' 40px ' + family;
      if (pal.shadow) { ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 2; }
      var fw = ctx.measureText(fromText).width;
      if (fw > 850) {
        var ratio = 850 / fw;
        ctx.font = weightBold + ' ' + Math.round(40 * ratio) + 'px ' + family;
      }
      ctx.fillText(fromText, 540, L.from);
      ctx.restore();
    }

    /* 하단 워터마크 */
    ctx.save();
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillStyle = pal.wm;
    ctx.font = '600 22px ' + SANS;
    spaced(ctx, 'doyulfather.github.io/card', 540, L.wm, 2.5);
    ctx.restore();

    /* 미리보기 접근성 라벨 & 안내문 */
    var nm = state.recipient.trim();
    canvas.setAttribute('aria-label', '완성된 카드 미리보기: ' + (nm ? nm + '님께 보내는 ' : '') + sit.label + ' 카드 — ' + bodyText.replace(/\n/g, ' '));
    if (msgNote) {
      if (state.lastTruncated) {
        msgNote.textContent = '⚠️ 문구가 길어서 카드에는 앞부분까지만 들어가요. 조금 줄이면 전부 들어가요.';
        msgNote.classList.add('warn');
      } else {
        msgNote.textContent = '마음에 안 들면 직접 고쳐도 돼요. 고치는 대로 카드에 바로 반영돼요.';
        msgNote.classList.remove('warn');
      }
    }
  }

  /* ── 8. 폰트 로드 후 렌더 ──────────────────────────── */

  var renderSeq = 0;
  var renderTimer = 0;

  function loadFontsForCard() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var sit = findSituation(state.situation);
    var sample = [sit.kicker, state.body, state.recipient, state.sender, 'To. From. 0123456789 doyulfather.github.io/card …'].join(' ');
    var jobs = [];
    try {
      jobs.push(document.fonts.load('600 68px "Noto Serif KR"', sample));
      jobs.push(document.fonts.load('700 68px "Noto Serif KR"', sample));
      jobs.push(document.fonts.load('600 68px "Noto Sans KR"', sample));
      jobs.push(document.fonts.load('700 68px "Noto Sans KR"', sample));
      jobs.push(document.fonts.load('800 26px "Noto Sans KR"', sample));
    } catch (e) { /* 폰트 API 미지원 환경 */ }
    return Promise.all(jobs).catch(function () {}).then(function () {
      return document.fonts.ready;
    }).catch(function () {});
  }

  function refreshCard() {
    var seq = ++renderSeq;
    return loadFontsForCard().then(function () {
      if (seq !== renderSeq) return;
      renderCard();
    });
  }

  function scheduleRender(delay) {
    if (renderTimer) clearTimeout(renderTimer);
    renderTimer = setTimeout(function () {
      renderTimer = 0;
      refreshCard();
    }, delay == null ? 30 : delay);
  }

  /* ── 9. UI 동기화 ──────────────────────────────────── */

  function autosize() {
    msgText.style.height = 'auto';
    var h = Math.max(128, Math.min(340, msgText.scrollHeight + 4));
    msgText.style.height = h + 'px';
  }

  function syncTextarea() {
    msgText.value = namePrefix() + state.body;
    autosize();
  }

  function syncPressed(container, attr, activeId) {
    var btns = container.querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-pressed', btns[i].getAttribute(attr) === activeId ? 'true' : 'false');
    }
  }

  function syncThemeButtons() {
    var btns = themesEl.querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-pressed', Number(btns[i].getAttribute('data-theme')) === state.theme ? 'true' : 'false');
    }
  }

  function syncFontButtons() {
    for (var i = 0; i < fontBtns.length; i++) {
      fontBtns[i].setAttribute('aria-pressed', fontBtns[i].getAttribute('data-font') === state.font ? 'true' : 'false');
    }
  }

  function updateCTA() {
    var nm = state.recipient.trim();
    var label = '"' + (nm || '소중한 분') + '"';
    ctaTitle.textContent = '🎵 방금 만든 카드에, ';
    var b = document.createElement('b');
    b.textContent = label;
    ctaTitle.appendChild(b);
    ctaTitle.appendChild(document.createTextNode(' 이름 넣은 15초 맞춤 노래 어때요?'));
  }

  /* ── 10. 토스트 / 모달 ─────────────────────────────── */

  var toastTimer = 0;
  function showToast(text, ms) {
    toastEl.textContent = text;
    toastEl.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, ms || 2600);
  }

  var modalUrl = null;
  function openModal(url) {
    if (modalUrl && modalUrl !== url) { try { URL.revokeObjectURL(modalUrl); } catch (e) {} }
    if (url) modalUrl = url;
    if (modalUrl) modalImg.src = modalUrl;
    modalEl.hidden = false;
    modalClose.focus();
  }
  function closeModal() {
    modalEl.hidden = true;
    saveBtn.focus();
  }
  modalClose.addEventListener('click', closeModal);
  modalEl.addEventListener('click', function (e) { if (e.target === modalEl) closeModal(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !modalEl.hidden) closeModal();
  });

  function isTouchDevice() {
    try {
      if (window.matchMedia && window.matchMedia('(pointer:coarse)').matches) return true;
    } catch (e) {}
    return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');
  }

  /* ── 11. 저장 / 복사 / 공유 ────────────────────────── */

  function canvasBlob() {
    return new Promise(function (resolve) {
      try {
        if (canvas.toBlob) {
          canvas.toBlob(function (b) { resolve(b); }, 'image/png');
        } else {
          resolve(null);
        }
      } catch (e) { resolve(null); }
    });
  }

  function fileName() {
    var sit = findSituation(state.situation);
    return 'doyulfather-card-' + sit.file + '.png';
  }

  function downloadBlob(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name; a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
    return url;
  }

  function doSave() {
    refreshCard().then(function () {
      return canvasBlob();
    }).then(function (blob) {
      if (!blob) { showToast('저장에 실패했어요. 잠시 후 다시 눌러 주세요.', 3000); return; }
      var url = downloadBlob(blob, fileName());
      var nm = state.recipient.trim();
      showToast('카드 저장 완료! 🎉 ' + (nm ? '"' + nm + '" 이름 넣은 ' : '') + '15초 맞춤 노래도 아래에서 볼 수 있어요.', 4200);
      if (isTouchDevice()) openModal(url);
    });
  }

  saveBtn.addEventListener('click', doSave);

  saveHelpBtn.addEventListener('click', function () {
    refreshCard().then(canvasBlob).then(function (blob) {
      openModal(blob ? URL.createObjectURL(blob) : canvas.toDataURL('image/png'));
    });
  });

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }
  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }

  copyBtn.addEventListener('click', function () {
    var txt = fullText();
    if (!txt) { showToast('복사할 문구가 비어 있어요. 문구를 먼저 적어 주세요.', 2600); return; }
    Promise.resolve(copyText(txt)).then(function (ok) {
      if (ok) showToast('문구를 복사했어요! 카톡에 붙여넣기만 하면 돼요 📋', 2600);
      else showToast('복사가 잘 안 됐어요. 문구 칸을 길게 눌러 직접 복사해 주세요.', 3200);
    });
  });

  shareBtn.addEventListener('click', function () {
    var shareText = fullText() + '\n\n🎁 10초 만에 카드 만들기 → ' + CARD_URL;
    var canFileShare = false, file = null;
    refreshCard().then(canvasBlob).then(function (blob) {
      if (blob && typeof File === 'function' && navigator.canShare) {
        try {
          file = new File([blob], fileName(), { type: 'image/png' });
          canFileShare = navigator.canShare({ files: [file] });
        } catch (e) { canFileShare = false; }
      }
      if (canFileShare && navigator.share) {
        return navigator.share({ files: [file], title: '도율파더 카드', text: shareText }).then(function () { return 'shared'; });
      }
      if (navigator.share) {
        return navigator.share({ title: '도율파더 카드', text: shareText }).then(function () { return 'shared'; });
      }
      return 'fallback';
    }).catch(function (err) {
      if (err && err.name === 'AbortError') return 'aborted';
      return 'fallback';
    }).then(function (result) {
      if (result === 'shared' || result === 'aborted') return;
      Promise.resolve(copyText(shareText)).then(function (ok) {
        if (ok) showToast('공유 문구와 링크를 복사했어요. 카톡·문자에 붙여넣기 하세요! 📤', 3000);
        else showToast('공유가 안 되면 📋 문구만 복사하기를 눌러 보내 주세요.', 3000);
      });
    });
  });

  /* ── 12. 선택 이벤트 ───────────────────────────────── */

  function selectSituation(id) {
    var prev = findSituation(state.situation);
    var next = findSituation(id);
    if (!next || next.id === state.situation) return;
    state.situation = next.id;
    state.msgIndex = 0;
    state.body = MESSAGES[state.situation][state.relation][0];
    if (!state.themeManual) state.theme = next.theme;
    syncPressed(tabsEl, 'data-situation', state.situation);
    syncThemeButtons();
    syncTextarea();
    scheduleRender(10);
  }

  function selectRelation(id) {
    if (id === state.relation) return;
    var found = false, i;
    for (i = 0; i < RELATIONS.length; i++) if (RELATIONS[i].id === id) found = true;
    if (!found) return;
    state.relation = id;
    state.msgIndex = 0;
    state.body = MESSAGES[state.situation][state.relation][0];
    syncPressed(relationsEl, 'data-relation', state.relation);
    syncTextarea();
    scheduleRender(10);
  }

  tabsEl.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('[data-situation]') : null;
    if (btn) selectSituation(btn.getAttribute('data-situation'));
  });

  relationsEl.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('[data-relation]') : null;
    if (btn) selectRelation(btn.getAttribute('data-relation'));
  });

  themesEl.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('[data-theme]') : null;
    if (!btn) return;
    state.theme = Number(btn.getAttribute('data-theme')) || 0;
    state.themeManual = true;
    syncThemeButtons();
    scheduleRender(0);
  });

  fontBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.font = btn.getAttribute('data-font') === 'sans' ? 'sans' : 'serif';
      syncFontButtons();
      scheduleRender(0);
    });
  });

  rerollBtn.addEventListener('click', function () {
    var pool = MESSAGES[state.situation][state.relation];
    state.msgIndex = (state.msgIndex + 1) % pool.length;
    state.body = pool[state.msgIndex];
    syncTextarea();
    scheduleRender(0);
    showToast('새 문구를 골랐어요! 마음에 들면 저장하세요 ✨', 1700);
  });

  recipientEl.addEventListener('input', function () {
    state.recipient = recipientEl.value;
    syncTextarea();
    updateCTA();
    scheduleRender(40);
  });

  senderEl.addEventListener('input', function () {
    state.sender = senderEl.value;
    scheduleRender(40);
  });

  msgText.addEventListener('input', function () {
    var v = msgText.value;
    var p = namePrefix();
    state.body = (p && v.indexOf(p) === 0) ? v.slice(p.length) : v;
    autosize();
    scheduleRender(60);
  });

  /* ── 13. 초기화 ────────────────────────────────────── */

  function init() {
    syncPressed(tabsEl, 'data-situation', state.situation);
    syncPressed(relationsEl, 'data-relation', state.relation);
    syncThemeButtons();
    syncFontButtons();
    syncTextarea();
    updateCTA();
    renderCard();               /* 폰트 준비 전 기본 폰트로 즉시 1차 렌더 */
    refreshCard();              /* 폰트 로드 완료 후 다시 렌더 */
    if (document.fonts && document.fonts.addEventListener) {
      try { document.fonts.addEventListener('loadingdone', function () { scheduleRender(10); }); } catch (e) {}
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
