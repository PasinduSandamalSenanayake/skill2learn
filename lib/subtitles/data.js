// The sample scene shown before you open a file.
export const SAMPLE = `1
00:00:04,200 --> 00:00:07,100
Did you hear that? The lighthouse
is humming again.

2
00:00:07,600 --> 00:00:10,300
<i>It hums whenever the fog rolls in.</i>

3
00:00:11,000 --> 00:00:13,900
- Then why is Nimal frightened?
- Because tonight there is no fog.

4
00:00:15,400 --> 00:00:16,800
[foghorn blares]

5
00:00:18,000 --> 00:00:21,500
MARA: Grab the lantern. We should climb
before the tide swallows the causeway.

6
00:00:22,100 --> 00:00:24,700
I don't trust those stairs, Mara.
They're rotten.

7
00:00:25,300 --> 00:00:28,400
Rotten stairs, a humming tower,
and a very stubborn sister.

8
00:00:29,000 --> 00:00:31,200
I'll go first. Keep the lantern high.

9
00:00:33,500 --> 00:00:36,900
Look! The lens is turning,
but nobody has wound the clockwork.

10
00:00:37,400 --> 00:00:40,000
Somebody did. Ask Nimal
why his hands are covered in grease.`;

// Words that "Hide common English words" removes.
export const COMMON = new Set(
  `a about after again all am an and any are aren't as ask at away back be because been before being big but by call came can can't come could couldn't day did didn't do does doesn't doing don't done down each even ever every everything feel few find first for from get gets getting give go goes going gone gonna good got gotta great had has hasn't have haven't he he'd he'll he's hello help her here here's hers hey hi him himself his how i i'd i'll i'm i've if in into is isn't it it'll it's its just keep kind know last leave let let's like little long look lot made make man many may maybe me mean might mine more most much must my myself need never new next nice no not nothing now of off oh ok okay old on one only or other our out over own people please put really right said same saw say see she she'd she'll she's should shouldn't show so some somebody someone something sorry stay still stop such sure take talk tell than thank thanks that that's the their them then there there's these they they'd they'll they're they've thing things think this those thought three through time to today together told tonight too try two uh um under until up us very wait wanna want was wasn't way we we'd we'll we're we've well went were weren't what what's when where where's which while who who's why will with without won't work would wouldn't yeah year years yes yet you you'd you'll you're you've your yours yourself`.split(
    " ",
  ),
);

// Irregular English forms: each group starts with the base word.
export const IRR = {};
`be am are been being is was were|go goes going gone went|do does did done doing|have has had having|say said|get got gotten|make made|know knew known|think thought|take took taken|see saw seen|come came|give gave given|find found|tell told|feel felt|keep kept|let letting|begin began begun|show shown|hear heard|run ran|hold held|bring brought|write wrote written|sit sat|stand stood|lose lost|pay paid|meet met|speak spoke spoken|lead led|grow grew grown|fall fell fallen|send sent|build built|understand understood|draw drew drawn|break broke broken|spend spent|rise risen|drive drove driven|buy bought|wear wore worn|choose chose chosen|eat ate eaten|fly flew flown|forget forgot forgotten|forgive forgave forgiven|freeze froze frozen|hide hid hidden|ride rode ridden|ring rang rung|sing sang sung|sink sank sunk|sleep slept|steal stole stolen|swear swore sworn|swim swam swum|teach taught|throw threw thrown|wake woke woken|win won|catch caught|fight fought|seek sought|sell sold|shoot shot|blow blew blown|bite bit bitten|shake shook shaken|drink drank drunk|dig dug|hang hung|stick stuck|strike struck|deal dealt|mean meant|dream dreamt|sweep swept|weep wept|leave leaving leaves|die dies died dying|lie lies lied lying|tie ties tied tying|use uses used using|man men|woman women|child children|foot feet|tooth teeth|mouse mice|goose geese|person people|wife wives|knife knives|wolf wolves|thief thieves`
  .split("|")
  .forEach((l) => {
    const [b, ...f] = l.split(" ");
    for (const x of f) IRR[x] = b;
  });

// Words that look like forms of another word but are not.
export const SOLO = new Set(
  "evening morning nothing something anything everything ceiling during building wedding clothing stocking news clothes pants goods hers ours yours theirs it's that's he's she's what's who's where's there's here's let's how's when's why's everyone's someone's".split(
    " ",
  ),
);

// Language codes for Google Translate links.
export const CODE = {
  english: "en",
  sinhala: "si",
  tamil: "ta",
  hindi: "hi",
  japanese: "ja",
  korean: "ko",
  chinese: "zh-CN",
  spanish: "es",
  french: "fr",
  german: "de",
  italian: "it",
  portuguese: "pt",
  russian: "ru",
  arabic: "ar",
  turkish: "tr",
  indonesian: "id",
  thai: "th",
  dutch: "nl",
  swedish: "sv",
};

export const LANGUAGES = Object.keys(CODE).map((name) => name[0].toUpperCase() + name.slice(1));
