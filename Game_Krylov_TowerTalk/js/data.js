'use strict';

var DIFFICULTY_CONFIG = {
  easy: {
    label: 'Лёгкий',
    timeLimit: 90,
    speedMult: 1,
    rounds: 3,
    pointsOk: 10,
    pointsPenalty: 3,
    tolerance: 22,
    distractors: 1,
    phraseLength: 3,
    lvl1Length: 5,
    lvl2Goal: 5
  },
  medium: {
    label: 'Средний',
    timeLimit: 75,
    speedMult: 1.45,
    rounds: 4,
    pointsOk: 15,
    pointsPenalty: 5,
    tolerance: 15,
    distractors: 2,
    phraseLength: 4,
    lvl1Length: 6,
    lvl2Goal: 6
  },
  hard: {
    label: 'Сложный',
    timeLimit: 60,
    speedMult: 1.95,
    rounds: 4,
    pointsOk: 20,
    pointsPenalty: 8,
    tolerance: 10,
    distractors: 2,
    phraseLength: 4,
    lvl1Length: 6,
    lvl2Goal: 7
  }
};

var RING_COLOR_CLASSES = [
  'ring--c0',
  'ring--c1',
  'ring--c2',
  'ring--c3',
  'ring--c4',
  'ring--c5'
];

var LEVEL1_PHRASES = [
  { words5: ['Умный', 'рыжий', 'кот', 'тихо', 'спит'], words6: ['Умный', 'рыжий', 'кот', 'тихо', 'спит', 'дома'], hint: 'О домашнем животном' },
  { words5: ['Свежий', 'южный', 'ветер', 'дует', 'с моря'], words6: ['Свежий', 'южный', 'ветер', 'тихо', 'дует', 'с моря'], hint: 'О погоде у берега' },
  { words5: ['Быстрый', 'новый', 'поезд', 'мчится', 'вдаль'], words6: ['Быстрый', 'новый', 'поезд', 'смело', 'мчится', 'вдаль'], hint: 'О дороге и пути' },
  { words5: ['Яркое', 'летнее', 'солнце', 'греет', 'землю'], words6: ['Яркое', 'летнее', 'солнце', 'тепло', 'греет', 'землю'], hint: 'О тёплом дне' },
  { words5: ['Малый', 'лесной', 'ёжик', 'несёт', 'яблоко'], words6: ['Шустрый', 'лесной', 'ёжик', 'быстро', 'несёт', 'яблоко'], hint: 'О лесном звере' },
  { words5: ['Добрый', 'ученик', 'громко', 'читает', 'книгу'], words6: ['Добрый', 'ученик', 'утром', 'громко', 'читает', 'книгу'], hint: 'О школе и чтении' },
  { words5: ['Тихая', 'чистая', 'река', 'течёт', 'плавно'], words6: ['Тихая', 'чистая', 'река', 'весной', 'течёт', 'плавно'], hint: 'О природе' },
  { words5: ['Зелёный', 'густой', 'лес', 'шумит', 'листвой'], words6: ['Зелёный', 'густой', 'лес', 'вечером', 'шумит', 'листвой'], hint: 'О лесе' },
  { words5: ['Синий', 'круглый', 'мяч', 'летит', 'высоко'], words6: ['Синий', 'круглый', 'мяч', 'легко', 'летит', 'высоко'], hint: 'Об игре во дворе' },
  { words5: ['Храбрый', 'рыцарь', 'крепко', 'держит', 'щит'], words6: ['Храбрый', 'рыцарь', 'в руке', 'крепко', 'держит', 'щит'], hint: 'О сказочном герое' },
  { words5: ['Весёлый', 'рыжий', 'щенок', 'лает', 'громко'], words6: ['Весёлый', 'рыжий', 'щенок', 'утром', 'лает', 'громко'], hint: 'О питомце' },
  { words5: ['Новый', 'умный', 'робот', 'строит', 'башню'], words6: ['Новый', 'умный', 'робот', 'быстро', 'строит', 'башню'], hint: 'О технике' }
];

var LEVEL1_DISTRACTORS = [
  'шкаф', 'ложка', 'вчера', 'сапог', 'чайник', 'гвоздь',
  'снежинка', 'облако', 'карандаш', 'мост', 'кнопка', 'тарелка',
  'фонарь', 'трамвай', 'огурец', 'билет', 'компас', 'парус',
  'рюкзак', 'будильник', 'якорь', 'тетрадь'
];

var LEVEL2_WORDS = [
  { word: 'бежать', pos: 'глагол', letter: 'Б', len: 6, topic: 'движение' },
  { word: 'писать', pos: 'глагол', letter: 'П', len: 6, topic: 'учёба' },
  { word: 'смотреть', pos: 'глагол', letter: 'С', len: 8, topic: 'жизнь' },
  { word: 'строить', pos: 'глагол', letter: 'С', len: 7, topic: 'техника' },
  { word: 'думать', pos: 'глагол', letter: 'Д', len: 6, topic: 'учёба' },
  { word: 'светить', pos: 'глагол', letter: 'С', len: 7, topic: 'природа' },
  { word: 'крутить', pos: 'глагол', letter: 'К', len: 7, topic: 'техника' },
  { word: 'катить', pos: 'глагол', letter: 'К', len: 6, topic: 'движение' },
  { word: 'прыгать', pos: 'глагол', letter: 'П', len: 7, topic: 'движение' },
  { word: 'решать', pos: 'глагол', letter: 'Р', len: 6, topic: 'учёба' },
  { word: 'летать', pos: 'глагол', letter: 'Л', len: 6, topic: 'природа' },
  { word: 'читать', pos: 'глагол', letter: 'Ч', len: 6, topic: 'учёба' },

  { word: 'книга', pos: 'существительное', letter: 'К', len: 5, topic: 'учёба' },
  { word: 'школа', pos: 'существительное', letter: 'Ш', len: 5, topic: 'учёба' },
  { word: 'парта', pos: 'существительное', letter: 'П', len: 5, topic: 'учёба' },
  { word: 'слово', pos: 'существительное', letter: 'С', len: 5, topic: 'учёба' },
  { word: 'ручка', pos: 'существительное', letter: 'Р', len: 5, topic: 'учёба' },
  { word: 'доска', pos: 'существительное', letter: 'Д', len: 5, topic: 'учёба' },

  { word: 'сосна', pos: 'существительное', letter: 'С', len: 5, topic: 'природа' },
  { word: 'ветер', pos: 'существительное', letter: 'В', len: 5, topic: 'природа' },
  { word: 'гроза', pos: 'существительное', letter: 'Г', len: 5, topic: 'природа' },
  { word: 'берег', pos: 'существительное', letter: 'Б', len: 5, topic: 'природа' },
  { word: 'трава', pos: 'существительное', letter: 'Т', len: 5, topic: 'природа' },
  { word: 'ручей', pos: 'существительное', letter: 'Р', len: 5, topic: 'природа' },
  { word: 'облако', pos: 'существительное', letter: 'О', len: 6, topic: 'природа' },
  { word: 'цветок', pos: 'существительное', letter: 'Ц', len: 6, topic: 'природа' },

  { word: 'робот', pos: 'существительное', letter: 'Р', len: 5, topic: 'техника' },
  { word: 'мотор', pos: 'существительное', letter: 'М', len: 5, topic: 'техника' },
  { word: 'экран', pos: 'существительное', letter: 'Э', len: 5, topic: 'техника' },
  { word: 'ракета', pos: 'существительное', letter: 'Р', len: 6, topic: 'техника' },
  { word: 'компас', pos: 'существительное', letter: 'К', len: 6, topic: 'техника' },
  { word: 'кабель', pos: 'существительное', letter: 'К', len: 6, topic: 'техника' },
  { word: 'прибор', pos: 'существительное', letter: 'П', len: 6, topic: 'техника' },
  { word: 'сигнал', pos: 'существительное', letter: 'С', len: 6, topic: 'техника' },

  { word: 'смелый', pos: 'прилагательное', letter: 'С', len: 6, topic: 'жизнь' },
  { word: 'синий', pos: 'прилагательное', letter: 'С', len: 5, topic: 'природа' },
  { word: 'тёплый', pos: 'прилагательное', letter: 'Т', len: 6, topic: 'природа' },
  { word: 'крепкий', pos: 'прилагательное', letter: 'К', len: 7, topic: 'техника' },
  { word: 'круглый', pos: 'прилагательное', letter: 'К', len: 7, topic: 'техника' },
  { word: 'умный', pos: 'прилагательное', letter: 'У', len: 5, topic: 'учёба' },
  { word: 'громкий', pos: 'прилагательное', letter: 'Г', len: 7, topic: 'жизнь' },
  { word: 'ясный', pos: 'прилагательное', letter: 'Я', len: 5, topic: 'природа' },
  { word: 'быстрый', pos: 'прилагательное', letter: 'Б', len: 7, topic: 'движение' },
  { word: 'верный', pos: 'прилагательное', letter: 'В', len: 6, topic: 'учёба' }
];

var LEVEL2_WIDTHS = [100, 114, 128, 142, 156, 170, 184, 198, 212, 226, 240];

var LEVEL2_TASKS = [
  {
    title: 'Ловите только глаголы (что делать?)',
    check: function (item) { return item.pos === 'глагол'; }
  },
  {
    title: 'Ловите только оранжевые кольца',
    check: function (item, colorCls) { return colorCls === 'ring--c0'; }
  },
  {
    title: 'Ловите только существительные',
    check: function (item) { return item.pos === 'существительное'; }
  },
  {
    title: 'Ловите только синие кольца',
    check: function (item, colorCls) { return colorCls === 'ring--c1'; }
  },
  {
    title: 'Ловите только прилагательные',
    check: function (item) { return item.pos === 'прилагательное'; }
  },
  {
    title: 'Ловите только зелёные кольца',
    check: function (item, colorCls) { return colorCls === 'ring--c2'; }
  },
  {
    title: 'Ловите слова на букву «К»',
    check: function (item) { return item.letter === 'К'; }
  },
  {
    title: 'Ловите только жёлтые кольца',
    check: function (item, colorCls) { return colorCls === 'ring--c3'; }
  },
  {
    title: 'Ловите слова на букву «С»',
    check: function (item) { return item.letter === 'С'; }
  },
  {
    title: 'Ловите только фиолетовые кольца',
    check: function (item, colorCls) { return colorCls === 'ring--c4'; }
  },
  {
    title: 'Ловите слова ровно из 5 букв',
    check: function (item) { return item.len === 5; }
  },
  {
    title: 'Ловите только бирюзовые кольца',
    check: function (item, colorCls) { return colorCls === 'ring--c5'; }
  },
  {
    title: 'Ловите слова по теме «Природа»',
    check: function (item) { return item.topic === 'природа'; }
  },
  {
    title: 'Ловите слова по теме «Техника»',
    check: function (item) { return item.topic === 'техника'; }
  }
];

var LEVEL2_HARD_TASKS = [
  {
    title: 'Ловите синие кольца по теме «Природа»',
    check: function (item, colorCls) { return colorCls === 'ring--c1' && item.topic === 'природа'; }
  },
  {
    title: 'Ловите зелёные глаголы',
    check: function (item, colorCls) { return colorCls === 'ring--c2' && item.pos === 'глагол'; }
  },
  {
    title: 'Ловите оранжевые кольца по теме «Техника»',
    check: function (item, colorCls) { return colorCls === 'ring--c0' && item.topic === 'техника'; }
  },
  {
    title: 'Ловите фиолетовые существительные',
    check: function (item, colorCls) { return colorCls === 'ring--c4' && item.pos === 'существительное'; }
  },
  {
    title: 'Ловите жёлтые прилагательные',
    check: function (item, colorCls) { return colorCls === 'ring--c3' && item.pos === 'прилагательное'; }
  },
  {
    title: 'Ловите бирюзовые кольца по теме «Учёба»',
    check: function (item, colorCls) { return colorCls === 'ring--c5' && item.topic === 'учёба'; }
  }
];

var LEVEL3_PHRASES = [
  { words3: ['Слово', 'строит', 'башню'], words4: ['Каждое', 'слово', 'строит', 'башню'] },
  { words3: ['Кольца', 'легли', 'ровно'], words4: ['Цветные', 'кольца', 'легли', 'ровно'] },
  { words3: ['Точный', 'глаз', 'видит'], words4: ['Точный', 'глаз', 'видит', 'размер'] },
  { words3: ['Умная', 'мысль', 'растёт'], words4: ['Умная', 'мысль', 'растёт', 'вверх'] },
  { words3: ['Пирамида', 'держит', 'смысл'], words4: ['Наша', 'пирамида', 'держит', 'смысл'] },
  { words3: ['Тихий', 'шаг', 'точнее'], words4: ['Спокойный', 'шаг', 'всегда', 'точнее'] },
  { words3: ['Друзья', 'учат', 'слова'], words4: ['Весёлые', 'друзья', 'учат', 'слова'] },
  { words3: ['Мастер', 'знает', 'меру'], words4: ['Добрый', 'мастер', 'знает', 'меру'] },
  { words3: ['Знания', 'ведут', 'вперёд'], words4: ['Новые', 'знания', 'ведут', 'вперёд'] },
  { words3: ['Успех', 'любит', 'труд'], words4: ['Большой', 'успех', 'любит', 'труд'] }
];

function shuffleArray(arr) {
  var copy = arr.slice();
  for (var i = copy.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

