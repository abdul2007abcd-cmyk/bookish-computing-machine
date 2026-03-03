// ─── Iqra Data Layer ──────────────────────────────────────────────────────────

const LETTERS = [
  { id:1,  ar:"ب", name:"Baa",   sound:"b",  iso:"ب",  ini:"بـ", med:"ـبـ", fin:"ـب", makhraj:"Lips",                   batch:1 },
  { id:2,  ar:"ت", name:"Taa",   sound:"t",  iso:"ت",  ini:"تـ", med:"ـتـ", fin:"ـت", makhraj:"Tongue tip / upper teeth",batch:1 },
  { id:3,  ar:"ث", name:"Thaa",  sound:"th", iso:"ث",  ini:"ثـ", med:"ـثـ", fin:"ـث", makhraj:"Tongue between teeth",   batch:1 },
  { id:4,  ar:"ن", name:"Noon",  sound:"n",  iso:"ن",  ini:"نـ", med:"ـنـ", fin:"ـن", makhraj:"Tongue tip / gum ridge", batch:1 },
  { id:5,  ar:"ي", name:"Yaa",   sound:"y",  iso:"ي",  ini:"يـ", med:"ـيـ", fin:"ـي", makhraj:"Middle of tongue",       batch:1 },
  { id:6,  ar:"ا", name:"Alif",  sound:"aa", iso:"ا",  ini:"ا",  med:"ـا",  fin:"ـا", makhraj:"Throat (air flow)",      batch:2 },
  { id:7,  ar:"ل", name:"Laam",  sound:"l",  iso:"ل",  ini:"لـ", med:"ـلـ", fin:"ـل", makhraj:"Tongue tip / gum ridge", batch:2 },
  { id:8,  ar:"ر", name:"Raa",   sound:"r",  iso:"ر",  ini:"رـ", med:"ـرـ", fin:"ـر", makhraj:"Tongue tip (rolled)",    batch:2 },
  { id:9,  ar:"و", name:"Waaw",  sound:"w",  iso:"و",  ini:"وـ", med:"ـوـ", fin:"ـو", makhraj:"Lips (rounded)",         batch:2 },
  { id:10, ar:"م", name:"Meem",  sound:"m",  iso:"م",  ini:"مـ", med:"ـمـ", fin:"ـم", makhraj:"Lips (closed)",          batch:2 },
  { id:11, ar:"ج", name:"Jeem",  sound:"j",  iso:"ج",  ini:"جـ", med:"ـجـ", fin:"ـج", makhraj:"Middle of tongue / palate",batch:3 },
  { id:12, ar:"ح", name:"Haa",   sound:"ħ",  iso:"ح",  ini:"حـ", med:"ـحـ", fin:"ـح", makhraj:"Throat (breath)",        batch:3 },
  { id:13, ar:"خ", name:"Khaa",  sound:"kh", iso:"خ",  ini:"خـ", med:"ـخـ", fin:"ـخ", makhraj:"Back of throat",         batch:3 },
  { id:14, ar:"د", name:"Daal",  sound:"d",  iso:"د",  ini:"دـ", med:"ـدـ", fin:"ـد", makhraj:"Tongue tip / upper teeth",batch:4 },
  { id:15, ar:"ه", name:"Haa'",  sound:"h",  iso:"ه",  ini:"هـ", med:"ـهـ", fin:"ـه", makhraj:"Throat (breath)",        batch:4 },
];

const HARAKAT = [
  { id:1, ex:"بَ", name:"Fatha",  sym:"◌َ", sound:"a",   roman:"ba", color:"#C07C1E", bg:"#FBF3E3", border:"#DEC898", desc:"Short 'a' as in 'cat'" },
  { id:2, ex:"بُ", name:"Damma",  sym:"◌ُ", sound:"u",   roman:"bu", color:"#1B6DB5", bg:"#EBF2FB", border:"#B0C9E8", desc:"Short 'u' as in 'put'" },
  { id:3, ex:"بِ", name:"Kasra",  sym:"◌ِ", sound:"i",   roman:"bi", color:"#1E7E4E", bg:"#EAF5EE", border:"#A0D4B4", desc:"Short 'i' as in 'sit'" },
  { id:4, ex:"بْ", name:"Sukoon", sym:"◌ْ", sound:"—",  roman:"b",  color:"#7B3FA0", bg:"#F4EEFA", border:"#C9AAE0", desc:"No vowel — consonant stop" },
  { id:5, ex:"بّ", name:"Shadda", sym:"◌ّ", sound:"×2", roman:"bb", color:"#C0392B", bg:"#FDECEA", border:"#F0B8B3", desc:"Double the consonant" },
];

const LESSONS = [
  {
    day:1, level:1, title:"Meet the Baa Family",
    objective:"Recognize ب ت ث — same base shape, only the dots change.",
    hero:"ب ت ث",
    cards:[
      { type:"concept", icon:"📖", title:"Arabic reads Right → Left", body:"Every Arabic word starts on the right\nand flows to the left  ←", visual:"← مرحبا →" },
      { type:"letter", lid:1 },
      { type:"letter", lid:2 },
      { type:"letter", lid:3 },
      { type:"insight", icon:"💡", title:"The Dot System", body:"Same curve — just count the dots!\nب = 1 dot below\nت = 2 dots above\nث = 3 dots above" },
    ],
    words:[
      { ar:"بَابٌ", roman:"baab", mean:"door" },
      { ar:"بَيْتٌ", roman:"bayt", mean:"house" },
      { ar:"تَمْرٌ", roman:"tamr", mean:"dates (fruit)" },
    ],
    quiz:[
      { q:"Which letter has ONE dot below?", opts:["ب","ت","ث","ن"], isAr:[true,true,true,true], ans:0 },
      { q:"Which letter has TWO dots above?", opts:["ب","ت","ث","ن"], isAr:[true,true,true,true], ans:1 },
      { q:"These 3 letters share the same…", opts:["Dots","Base shape","Sound","Name"], isAr:[false,false,false,false], ans:1 },
    ]
  },
  {
    day:2, level:1, title:"Noon & Yaa",
    objective:"Learn ن and ي — complete the first letter batch.",
    hero:"ن ي",
    cards:[
      { type:"letter", lid:4 },
      { type:"letter", lid:5 },
      { type:"insight", icon:"🎯", title:"Batch 1 Complete!", body:"You now know 5 letters:\nب ت ث ن ي\nAll share similar curves and dots." },
    ],
    words:[
      { ar:"نَارٌ", roman:"naar", mean:"fire" },
      { ar:"يَدٌ",  roman:"yad",  mean:"hand" },
      { ar:"بَيْتٌ", roman:"bayt", mean:"house" },
    ],
    quiz:[
      { q:"Which letter is Noon?",           opts:["ي","ن","ب","ت"],          isAr:[true,true,true,true],    ans:1 },
      { q:"Yaa makes a sound like…",         opts:["'b'","'n'","'y'","'t'"],  isAr:[false,false,false,false], ans:2 },
      { q:"How many letters in Batch 1?",    opts:["3","4","5","6"],           isAr:[false,false,false,false], ans:2 },
    ]
  },
  {
    day:3, level:1, title:"Alif & Laam — The Royal Pair",
    objective:"Learn ا and ل, and discover the definite article الـ.",
    hero:"ا ل",
    cards:[
      { type:"letter", lid:6 },
      { type:"letter", lid:7 },
      { type:"insight", icon:"✨", title:"الـ means 'The'", body:"Alif + Laam together = الـ\nThis is 'the' in Arabic!\n\nالبَيْت = the house\nالنَّار = the fire" },
    ],
    words:[
      { ar:"الْبَيْتُ", roman:"al-bayt", mean:"the house" },
      { ar:"اللَّيْلُ", roman:"al-layl", mean:"the night" },
      { ar:"لَيْلٌ",   roman:"layl",    mean:"night" },
    ],
    quiz:[
      { q:"What does الـ mean?",   opts:["A","The","This","That"],  isAr:[false,false,false,false], ans:1 },
      { q:"Which letter is Alif?", opts:["ل","ب","ا","ن"],          isAr:[true,true,true,true],    ans:2 },
      { q:"Laam sounds like…",     opts:["'r'","'n'","'l'","'m'"],  isAr:[false,false,false,false], ans:2 },
    ]
  },
];

const SENTENCES = [
  { ar:"الْبَيْتُ كَبِيرٌ",       mean:"The house is big" },
  { ar:"كَتَبَ الطَّالِبُ",        mean:"The student wrote" },
  { ar:"ذَهَبَ الرَّجُلُ",         mean:"The man went" },
  { ar:"الْكِتَابُ جَمِيلٌ",       mean:"The book is beautiful" },
  { ar:"شَرِبَ الْوَلَدُ مَاءً",   mean:"The boy drank water" },
];

const EOD_SENTENCES = {
  1: [
    { ar:"بَابٌ كَبِيرٌ",   mean:"A big door",        words:[{w:"بَابٌ",roman:"baabun",mean:"a door"},{w:"كَبِيرٌ",roman:"kabiirun",mean:"big"}] },
    { ar:"بَيْتٌ جَمِيلٌ",  mean:"A beautiful house",  words:[{w:"بَيْتٌ",roman:"baytun",mean:"a house"},{w:"جَمِيلٌ",roman:"jamiilun",mean:"beautiful"}] },
    { ar:"هَذَا بَيْتٌ",    mean:"This is a house",    words:[{w:"هَذَا",roman:"haadha",mean:"this"},{w:"بَيْتٌ",roman:"baytun",mean:"a house"}] },
  ],
  2: [
    { ar:"نَارٌ كَبِيرَةٌ",  mean:"A big fire",          words:[{w:"نَارٌ",roman:"naarun",mean:"fire"},{w:"كَبِيرَةٌ",roman:"kabiira",mean:"big (fem.)"}] },
    { ar:"يَدٌ صَغِيرَةٌ",   mean:"A small hand",         words:[{w:"يَدٌ",roman:"yadun",mean:"hand"},{w:"صَغِيرَةٌ",roman:"saghiira",mean:"small (fem.)"}] },
    { ar:"هَذِهِ نَارٌ",     mean:"This is fire",          words:[{w:"هَذِهِ",roman:"haadhihi",mean:"this (fem.)"},{w:"نَارٌ",roman:"naarun",mean:"fire"}] },
  ],
  3: [
    { ar:"الْبَيْتُ كَبِيرٌ",         mean:"The house is big",         words:[{w:"الْبَيْتُ",roman:"al-baytu",mean:"the house"},{w:"كَبِيرٌ",roman:"kabiirun",mean:"big"}] },
    { ar:"اللَّيْلُ جَمِيلٌ",          mean:"The night is beautiful",   words:[{w:"اللَّيْلُ",roman:"al-laylu",mean:"the night"},{w:"جَمِيلٌ",roman:"jamiilun",mean:"beautiful"}] },
    { ar:"الْبَابُ مَفْتُوحٌ",          mean:"The door is open",          words:[{w:"الْبَابُ",roman:"al-baabu",mean:"the door"},{w:"مَفْتُوحٌ",roman:"maftuuhun",mean:"open"}] },
    { ar:"الرَّجُلُ فِي الْبَيْتِ",     mean:"The man is in the house",   words:[{w:"الرَّجُلُ",roman:"ar-rajulu",mean:"the man"},{w:"فِي",roman:"fii",mean:"in"},{w:"الْبَيْتِ",roman:"al-bayti",mean:"the house"}] },
  ],
};
