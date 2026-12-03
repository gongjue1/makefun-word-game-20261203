// Blend Lab — the word list.
// Each entry is a real portmanteau: two everyday words fused into one.
// `aPart` + `bPart` === `blend`: the head comes from word A, the tail from
// word B. That split is what the game shows as the "blend anatomy" after
// every round, so a player learns how the new word was welded together.
export const BLENDS = [
  { a: 'breakfast', aDef: 'the morning meal', b: 'lunch', bDef: 'the midday meal', blend: 'brunch', aPart: 'br', bPart: 'unch', clue: 'A late-morning meal that covers both.' },
  { a: 'smoke', aDef: 'fumes from burning', b: 'fog', bDef: 'low cloud', blend: 'smog', aPart: 'sm', bPart: 'og', clue: 'Hazy city air you can taste.' },
  { a: 'motor', aDef: 'engine-powered', b: 'hotel', bDef: 'a place to sleep', blend: 'motel', aPart: 'mo', bPart: 'tel', clue: 'A roadside inn for drivers.' },
  { a: 'spoon', aDef: 'for soup and cereal', b: 'fork', bDef: 'for stabbing food', blend: 'spork', aPart: 'sp', bPart: 'ork', clue: 'One utensil that does two jobs.' },
  { a: 'friend', aDef: 'someone on your side', b: 'enemy', bDef: 'someone against you', blend: 'frenemy', aPart: 'fren', bPart: 'emy', clue: 'A pal you cannot quite trust.' },
  { a: 'glamour', aDef: 'fancy and sparkling', b: 'camping', bDef: 'sleeping outdoors', blend: 'glamping', aPart: 'glam', bPart: 'ping', clue: 'Tents, but with a proper bed.' },
  { a: 'web', aDef: 'the internet', b: 'seminar', bDef: 'a teaching session', blend: 'webinar', aPart: 'web', bPart: 'inar', clue: 'A class you attend from your sofa.' },
  { a: 'pod', aDef: 'a small capsule', b: 'broadcast', bDef: 'sent out to many', blend: 'podcast', aPart: 'pod', bPart: 'cast', clue: 'A radio show that waits for you.' },
  { a: 'hungry', aDef: 'needing food', b: 'angry', bDef: 'mad and snappy', blend: 'hangry', aPart: 'h', bPart: 'angry', clue: 'Mad because your stomach is empty.' },
  { a: 'gigantic', aDef: 'huge', b: 'enormous', bDef: 'very huge', blend: 'ginormous', aPart: 'gi', bPart: 'normous', clue: 'Bigger than big — huge times two.' },
  { a: 'information', aDef: 'facts and details', b: 'commercial', bDef: 'a TV advert', blend: 'infomercial', aPart: 'info', bPart: 'mercial', clue: 'A long advert that teaches you things.' },
  { a: 'mock', aDef: 'pretend, make fun of', b: 'documentary', bDef: 'a factual film', blend: 'mockumentary', aPart: 'mock', bPart: 'umentary', clue: 'A fake documentary, played straight.' },
  { a: 'education', aDef: 'learning', b: 'entertainment', bDef: 'fun and shows', blend: 'edutainment', aPart: 'edu', bPart: 'tainment', clue: 'Learning disguised as fun.' },
  { a: 'net', aDef: 'the internet', b: 'etiquette', bDef: 'good manners', blend: 'netiquette', aPart: 'net', bPart: 'iquette', clue: 'Manners for the online world.' },
  { a: 'work', aDef: 'your job', b: 'alcoholic', bDef: 'addicted to drink', blend: 'workaholic', aPart: 'work', bPart: 'aholic', clue: 'Addicted to the office, not the bar.' },
  { a: 'chocolate', aDef: 'the sweet brown stuff', b: 'alcoholic', bDef: 'addicted to drink', blend: 'chocoholic', aPart: 'choc', bPart: 'oholic', clue: 'Cannot say no to one more square.' },
  { a: 'brother', aDef: 'a male sibling', b: 'romance', bDef: 'close affection', blend: 'bromance', aPart: 'bro', bPart: 'mance', clue: 'Two best mates, inseparable.' },
  { a: 'chill', aDef: 'relaxed and calm', b: 'relax', bDef: 'take it easy', blend: 'chillax', aPart: 'chill', bPart: 'ax', clue: 'To unwind, twice over.' },
  { a: 'cybernetic', aDef: 'machine-controlled', b: 'organism', bDef: 'a living thing', blend: 'cyborg', aPart: 'cyb', bPart: 'org', clue: 'Half human, half machine.' },
  { a: 'man', aDef: 'a male person', b: 'explain', bDef: 'to make clear', blend: 'mansplain', aPart: 'man', bPart: 'splain', clue: 'Explaining the obvious, unasked.' },
  { a: 'web', aDef: 'the internet', b: 'log', bDef: 'a diary record', blend: 'blog', aPart: 'b', bPart: 'log', clue: 'An online diary anyone can read.' },
  { a: 'emotion', aDef: 'a feeling', b: 'icon', bDef: 'a small picture', blend: 'emoticon', aPart: 'emot', bPart: 'icon', clue: 'A face made of punctuation.' },
  { a: 'stay', aDef: 'remain at home', b: 'vacation', bDef: 'a holiday trip', blend: 'staycation', aPart: 'stay', bPart: 'cation', clue: 'A holiday without leaving town.' },
  { a: 'biography', aDef: 'a life story', b: 'picture', bDef: 'a film', blend: 'biopic', aPart: 'bio', bPart: 'pic', clue: 'A film about a real person.' },
  { a: 'drama', aDef: 'serious story', b: 'comedy', bDef: 'funny story', blend: 'dramedy', aPart: 'dra', bPart: 'medy', clue: 'A show that makes you laugh and cry.' },
  { a: 'camera', aDef: 'for photos', b: 'recorder', bDef: 'for video', blend: 'camcorder', aPart: 'cam', bPart: 'corder', clue: 'A camera that films as well.' },
  { a: 'breath', aDef: 'what you exhale', b: 'analyzer', bDef: 'a measuring device', blend: 'breathalyzer', aPart: 'breath', bPart: 'alyzer', clue: 'It checks what you have been drinking.' },
  { a: 'picture', aDef: 'an image', b: 'element', bDef: 'a tiny part', blend: 'pixel', aPart: 'pix', bPart: 'el', clue: 'The smallest dot of a screen.' },
  { a: 'modulator', aDef: 'changes a signal', b: 'demodulator', bDef: 'changes it back', blend: 'modem', aPart: 'mod', bPart: 'em', clue: 'The box that brings the internet in.' },
  { a: 'video', aDef: 'moving pictures', b: 'blog', bDef: 'an online diary', blend: 'vlog', aPart: 'v', bPart: 'log', clue: 'A diary you watch instead of read.' },
];
