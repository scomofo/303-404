/* Original A/B phrases. Scores and teaching copy use 1–16, like the hardware.
   createProject converts to Studio's zero-based indices once, for both playback and editing. */
(() => {
  const exercises = [];
  const scores = new Map();
  function add(skill, id, bpm, a, edit, question, prompt, choices, answer, hint, explanation) {
    const title = id.split('-').map(word => word[0].toUpperCase() + word.slice(1)).join(' ');
    exercises.push({ id, skill, title, question, prompt, choices, answer, hint, explanation, bpm });
    scores.set(id, { a, edit });
  }

  // B replaces specified drum rows or bass articulations. Individual pitches merge
  // by step, including explicit rests. All other notes, sounds and levels stay put.
  function createProject(banks, exercise) {
    const P = globalThis.DCStudioProject;
    const item = exercises.find(entry => entry.id === exercise?.id);
    if (!item) throw new Error('Unknown listening exercise.');
    const { a, edit } = scores.get(item.id);
    const project = P.createProject(banks, { bpm: item.bpm });
    const steps = hits => (hits || []).map(n => n - 1);
    const source = {
      id: 'ear-' + item.id, title: item.title, type: 'practice',
      detail: 'Original 303–404 listening exercise', review: false, edited: false,
    };
    function scene(id, score) {
      return {
        id, name: item.title + ' ' + id,
        drums: {
          source, steps: 16, pair: {},
          rows: Object.fromEntries(P.VOICES.map(key => [key, steps(score.rows[key])])),
        },
        bass: {
          source, waveform: score.waveform || 'sawtooth',
          notes: Array.from({ length: 16 }, (_, i) => score.notes?.[i + 1] ?? null),
          accent: steps(score.accent), slide: steps(score.slide),
        },
        mix: {
          drums: .84, bass: .75, cutoff: score.cutoff ?? 1150, resonance: 3.5,
          muteDrums: !!score.muteDrums, muteBass: !!score.muteBass,
        },
      };
    }
    const b = { ...a, ...edit, rows: { ...a.rows, ...edit.rows }, notes: { ...a.notes, ...edit.notes } };
    project.name = item.title;
    // C and D are independent working copies. Editing them leaves the comparison intact.
    project.scenes = [scene('A', a), scene('B', b), scene('C', a), scene('D', b)];
    project.arrangement = [{ scene: 'A', bars: 2 }, { scene: 'B', bars: 2 }];
    project.lastScene = 'B';
    return P.validateProject(project);
  }

  const pulse = [1, 5, 9, 13], backbeat = [5, 13], offbeat = [3, 7, 11, 15];
  const eighths = [1, 3, 5, 7, 9, 11, 13, 15];

  add('rhythm', 'platform-one', 108,
    { rows: { bd: pulse, sd: backbeat, ch: offbeat } },
    { rows: { ch: [3, 7, 11] } },
    'Which hit goes missing?', 'Count “one and two and three and four and.” Listen to the space before the loop starts again.',
    ['The last kick', 'The last hi-hat', 'The last snare'], 1,
    'Follow the thin tick between the heavier drum hits. Count those ticks in each bar.',
    'B drops the hi-hat on step 15, the “and” of four. The kick and snare still land together on four.');

  add('bass', 'violet-hour', 102,
    { rows: { bd: [1, 9], cp: backbeat }, notes: { 1:'D2', 4:'A2', 7:'F2', 9:'D2', 12:'A2', 15:'F2' }, waveform:'square' },
    { notes: { 1:'D3', 9:'D3' } },
    'Where does the bass jump up?', 'Follow the note that lands with each kick. Compare its pitch in A and B.',
    ['On beats one and three', 'Only on beat four', 'On every note'], 0,
    'Hum the first note of each half of the bar. Both halves start with a kick.',
    'The D under each kick rises an octave from D2 to D3. The answering A and F stay put.');

  add('accents', 'paper-moon', 112,
    { rows: { bd: [1, 9], rs: backbeat }, notes: { 1:'G2', 3:'G2', 5:'G2', 7:'G2', 9:'G2', 11:'G2', 13:'G2', 15:'G2' }, cutoff:720, accent:pulse },
    { accent: offbeat },
    'Where does the bass lean in B?', 'Tap four steady beats. Listen for the brighter, louder note in each pair.',
    ['On every note', 'Right on each beat', 'Between the beats'], 2,
    'Say “one and, two and.” Is the numbered word or the “and” stronger in B?',
    'The accents move from the four beats to steps 3, 7, 11 and 15. All eight notes are still G2.');

  add('slides', 'glass-house', 98,
    { rows: { bd: [1, 9], ch: [4, 8, 12, 16] }, notes: { 1:'C2', 2:'C3', 5:'G2', 7:'D#2', 9:'C2', 10:'C3', 13:'G2' }, waveform:'square' },
    { slide: [1, 9] },
    'Which way does B glide?', 'Follow the two close bass notes at the start of each half-bar. Listen for a continuous bend.',
    ['Low to high', 'High to low', 'Up and back down'], 0,
    'Hum the note under the kick, then follow the pitch immediately after it.',
    'Slides on steps 1 and 9 connect C2 to C3. Each glide climbs one octave.');

  add('arrangement', 'low-tide', 106,
    { rows: { bd: [1, 4, 9, 11], sd: backbeat, ch: offbeat }, notes: { 1:'F2', 3:'F2', 6:'C3', 9:'G#2', 12:'G2', 15:'C2' }, accent:[1, 9] },
    { muteDrums: true },
    'What plays alone in B?', 'Separate the pitched line from the drum hits. Which sound keeps going through the second half?',
    ['The kick', 'The bassline', 'The hi-hat'], 1,
    'Try humming the notes as B begins. Can you still hear the snare behind them?',
    'B mutes the entire drum mix. The same six-note bass phrase continues on its own.');

  add('rhythm', 'south-pier', 96,
    { rows: { bd: [1, 7, 9, 11], cp: backbeat, ch: offbeat } },
    { rows: { cp: [5, 12] } },
    'Did the second clap move?', 'Tap beats two and four with the claps in A. Keep tapping at the same speed in B.',
    ['One step later', 'It stays on four', 'One step earlier'], 2,
    'Tap four steady beats. Does the second clap land just before or just after your last tap?',
    'The second clap moves from step 13 to 12, a sixteenth early. It now lands between the last kick and your fourth tap.');

  add('bass', 'blue-room', 116,
    { rows: { bd: pulse, ch: [7, 15] }, notes: { 2:'A2', 4:'C3', 6:'E3', 10:'A2', 12:'C3', 14:'E3' }, cutoff:1550 },
    { notes: { 10:'E3', 14:'A2' } },
    'How does the bass finish in B?', 'Hum the three notes after beat three. Trace their shape with your hand.',
    ['It rises', 'It falls', 'It stays level'], 1,
    'Compare the first and last pitch of the second three-note phrase.',
    'B reverses the last three notes to E3, C3, A2. The opening phrase still climbs.');

  add('accents', 'corner-shop', 94,
    { rows: { bd: [1, 9], sd: [4, 5, 12, 13], ch: [3, 7, 11, 15] } },
    { rows: { ac: [5, 13] } },
    'Which snare hit gets stronger?', 'The snare plays two quick pairs per bar. Compare the weight of the hits within each pair.',
    ['Both equally', 'The first hit', 'The second hit'], 2,
    'The pair straddles the count. Tap beats two and four and listen for which hit lines up.',
    'B accents steps 5 and 13. Those are the second hits of the pairs, on beats two and four.');

  add('slides', 'signal-hill', 104,
    { rows: { bd: [1, 7, 11], sd: [9] }, notes: { 1:'A2', 4:'E3', 5:'E2', 8:'A2', 11:'C3', 12:'C2', 15:'E2' }, slide:[4, 11], cutoff:1600 },
    { slide: [] },
    'What happens to the bends?', 'Listen to the two big downward leaps. Compare the gap between the high note and the low one.',
    ['They both glide longer', 'The notes separate', 'They reverse direction'], 1,
    'Focus on the little silence before each low note in B.',
    'B removes the slides from steps 4 and 11. The pitches still fall an octave, now with separate attacks.');

  add('arrangement', 'amber-line', 120,
    { rows: { bd: pulse, cp: backbeat, oh: offbeat }, notes: { 2:'C2', 3:'G2', 6:'C2', 7:'G2', 10:'D#2', 11:'A#2', 14:'F2', 15:'C3' }, muteBass:true, waveform:'square' },
    { muteBass: false },
    'What joins the drums?', 'Lock onto the steady kick. Listen for a new layer between its hits in B.',
    ['A bass riff', 'A snare roll', 'A cymbal wash'], 0,
    'Listen for a repeating low and high pitch you can sing.',
    'B brings in a bouncing square-wave bass riff. The kick, clap and open hats continue unchanged.');

  add('rhythm', 'market-street', 114,
    { rows: { bd: [1, 9], sd: backbeat, rs: [3, 8, 11, 16] } },
    { rows: { bd: [1, 7, 9, 15] } },
    'How many kicks per bar in B?', 'Count the low thumps. Start again at one every time the snare pair repeats.',
    ['Three', 'Two', 'Four'], 2,
    'Count the low hits before the first snare and just after it. The second half repeats that pattern.',
    'B adds kicks at steps 7 and 15 to the original hits on 1 and 9. That makes four kicks per bar.');

  add('bass', 'cedar-park', 92,
    { rows: { bd:[1, 8, 11], rs: backbeat }, notes: { 1:'F2', 3:'G#2', 5:'C3', 7:'D#3', 9:'F3', 11:'D#3', 13:'C3', 15:'G#2' }, waveform:'square' },
    { notes: { 5:null, 7:null } },
    'Which beat has no bass in B?', 'Count four beats per bar. Listen for a whole beat of space in the rising bass phrase.',
    ['Beat two', 'Beat three', 'Beat four'], 0,
    'Use the first sharp rim hit as a marker. Does the bass answer underneath it?',
    'Steps 5 and 7 become rests, clearing beat two. The high F still lands on beat three.');

  add('accents', 'green-light', 118,
    { rows: { bd: pulse, rs: backbeat }, notes: { 3:'D2', 7:'D2', 11:'D2', 15:'D2' }, waveform:'square', cutoff:640, accent:[3, 11] },
    { accent: [] },
    'How does the bass feel in B?', 'Listen to the four offbeat notes. Compare the first and third with the other two.',
    ['All four sound even', 'The louder hits swap', 'Every note gets louder'], 0,
    'Follow the bright edge of the first bass note each bar. Does that emphasis return?',
    'B removes the accents on steps 3 and 11. All four notes now use the same softer attack.');

  add('slides', 'after-dark', 110,
    { rows: { bd:[1, 5, 9, 12], cp:[13] }, notes: { 1:'G2', 2:'D3', 5:'G2', 6:'D3', 9:'G2', 10:'D3', 13:'G2', 14:'D3' }, cutoff:1250 },
    { slide: [9, 13] },
    'Where do the notes join?', 'The same pair plays on each beat. Listen for the part of B where the bass starts to glide.',
    ['The first two beats', 'The last two beats', 'Every beat'], 1,
    'Compare the pairs just before and just after the middle of each bar.',
    'Only the pairs on beats three and four glide in B. Steps 9 and 13 carry the slide marks.');

  add('arrangement', 'red-brick', 100,
    { rows: { bd: [1, 4, 7, 12], sd: [9], ch: eighths }, notes: { 1:'E2', 6:'B2', 9:'G2', 11:'B2', 15:'D3' }, cutoff:800 },
    { rows: { bd:[], sd:[] } },
    'Which drum keeps time in B?', 'Keep the bass melody in your head and listen for the percussion that remains behind it.',
    ['Closed hi-hat', 'Snare', 'Kick'], 0,
    'Listen high above the bass for a short tick twice per beat.',
    'The kick and snare drop out. Eight closed hats keep the same pulse over the bass.');

  add('rhythm', 'orbit', 122,
    { rows: { bd: pulse, sd: backbeat, oh: [3, 7, 11] } },
    { rows: { sd: [5, 13, 14, 15, 16] } },
    'Where does the roll land?', 'Count the four kicks in each bar. Find the beat where the snare suddenly speeds up.',
    ['Beat four', 'Beat one', 'Beat three'], 0,
    'Keep tapping the kick through the burst. Which kick starts it?',
    'B adds three snare hits after the one on step 13. Four quick sixteenths fill beat four.');

  add('bass', 'north-window', 104,
    { rows: { bd:[1, 6, 9, 15], cp:backbeat }, notes: { 1:'A2', 4:'C3', 6:'E3', 8:'D3', 9:'C3', 12:'A2', 15:'G2' }, cutoff:1450 },
    { notes: { 1:'A1', 4:'C2', 6:'E2', 8:'D2', 9:'C2', 12:'A1', 15:'G1' } },
    'Where does the riff move?', 'Follow the entire bass melody across the switch. Compare its register in A and B.',
    ['Up an octave', 'It stays put', 'Down an octave'], 2,
    'Hum the first note in A and hold it until B starts. Listen for the same note in a different range.',
    'Every bass note moves down twelve semitones. The rhythm and the shape of the riff stay the same.');

  add('accents', 'east-bank', 101,
    { rows: { bd: [1, 3, 9, 11], cp: backbeat, ch: [7, 15], ac: [3, 11] } },
    { rows: { ac:[1, 9] } },
    'Which kick carries the weight?', 'Listen to the two pairs of low hits per bar. Which hit in each pair comes through stronger in B?',
    ['The second', 'The first', 'Both are equal'], 1,
    'Count “one and” with the kicks. Compare the downbeat with the following “and.”',
    'The accents shift from 3 and 11 to 1 and 9. That puts more weight on the first kick of each pair.');

  add('slides', 'night-ferry', 90,
    { rows: { bd: pulse, rs: [7, 15] }, notes: { 1:'D2', 5:'A2', 7:'D3', 9:'D2', 13:'D3', 14:'A2', 15:'D2' }, waveform:'square', cutoff:950 },
    { slide: [13, 14] },
    'How many bends end the phrase?', 'Follow the last three bass notes in B. Count each glide from one pitch to the next.',
    ['Two', 'One', 'None'], 0,
    'Trace the fall from high D to low D. Listen for an A in the middle.',
    'Slides on steps 13 and 14 join D3 to A2 and A2 to D2. Three pitches make two bends.');

  add('arrangement', 'sandstone', 124,
    { rows: { bd: [1, 7, 9, 11], cp: backbeat }, notes: { 1:'B2', 4:'D3', 6:'F#3', 9:'A2', 12:'F#2', 14:'D2' }, accent: [4, 12] },
    { rows: { ch:eighths, oh:[4, 12] } },
    'Which layer fills the gaps?', 'Tap along to the kick and clap. Listen above them for a new part in B.',
    ['Low toms', 'A second clap', 'A hi-hat pattern'], 2,
    'Follow the quick ticks and the longer hiss just before each clap.',
    'B layers closed hats on the eighths and two open hats on steps 4 and 12. The bass and backbeat keep playing.');

  add('rhythm', 'district-five', 110,
    { rows: { bd:[1, 4, 9, 14], cp:backbeat, ch:offbeat } },
    { rows: { ch:[3, 11], oh:[7, 15] } },
    'What changes on every other hat?', 'Count four hat hits per bar. Listen to the length of the second and fourth in B.',
    ['They ring longer', 'They disappear', 'They arrive late'], 0,
    'Listen to the trail after each hat. A longer hiss can start on the very same step.',
    'B swaps two closed hats for open ones. The hits still start on steps 7 and 15, but the sound lasts longer.');

  add('bass', 'twin-lakes', 105,
    { rows: { bd: [1, 7, 10], sd: backbeat }, notes: { 1:'C2', 4:'D#2', 7:'G2', 9:'C2', 12:'D#2', 15:'G2' }, waveform:'square', cutoff:850 },
    { notes: { 7:'C2', 15:'C2' } },
    'Where does each phrase land?', 'There are two short bass phrases per bar. Compare the last note of each with its starting note in B.',
    ['Higher', 'The same pitch', 'Lower'], 1,
    'Hum the first note and keep holding it through the other two. Listen for a match.',
    'Each phrase in B starts and ends on C2. The two Gs on steps 7 and 15 have moved down to C.');

  add('accents', 'satin', 88,
    { rows: { bd: [1, 9], rs: [5, 13] }, notes: { 2:'E2', 3:'E2', 4:'E2', 10:'B2', 11:'B2', 12:'B2' }, cutoff:820, waveform:'square' },
    { accent: [3, 11] },
    'Which note pops out?', 'After each kick, listen to a group of three quick bass notes. Find the strongest note in each group in B.',
    ['The middle note', 'The last note', 'The first note'], 0,
    'Say “da da da” immediately after the kick. Copy the emphasis you hear.',
    'B accents the middle notes on steps 3 and 11. The pitch stays the same inside each group.');

  add('slides', 'rain-check', 108,
    { rows: { bd: [1, 9, 12], cp: backbeat }, notes: { 2:'F2', 3:'C3', 6:'D#3', 7:'G#2', 10:'F2', 11:'C3', 14:'D#3', 15:'G#2' }, slide:[2, 10] },
    { slide: [6, 14] },
    'Which leaps glide in B?', 'The bass alternates climbing and falling pairs. Find which pairs stay connected after the change.',
    ['All the pairs', 'The rising pairs', 'The falling pairs'], 2,
    'Compare the notes just after the kick on one with those just after the clap on two.',
    'B moves the slides to steps 6 and 14. The fall from D#3 to G#2 is connected, while the climb breaks into two attacks.');

  add('arrangement', 'silver-city', 128,
    { rows: { bd: pulse, sd: backbeat, rs:[4, 8, 12, 16], ch:offbeat }, notes: { 1:'C#2', 3:'C#3', 6:'E2', 7:'G#2', 10:'B2', 12:'G#2', 15:'C#3' }, waveform:'square' },
    { muteBass:true },
    'Which layer drops out?', 'Pick out the pitched riff, the low drum and the high ticks. Follow all three into B.',
    ['The hi-hat', 'The kick', 'The bassline'], 2,
    'The kick is a short thump at one pitch. Listen for the sound that plays a melody.',
    'B mutes the bassline. The four kicks, backbeat, rim hits and hats carry the groove on their own.');

  add('rhythm', 'terracotta', 100,
    { rows: { bd: [1, 7, 9], ch:[3, 7, 11], sd:[5], ht:[13], mt:[14], lt:[15] } },
    { rows: { ht:[15], lt:[13] } },
    'Which way do the toms travel?', 'Listen to the three drum hits on beat four. Follow their pitches from the first to the last in B.',
    ['High to low', 'Low to high', 'High, low, high'], 1,
    'Follow the round, drum-like sounds at the end. Compare the deep boom with the higher tap.',
    'B reverses the fill to low, middle, high. The toms still play on steps 13, 14 and 15.');

  add('bass', 'opal', 118,
    { rows: { bd:pulse, cp:backbeat }, notes: { 1:'G2', 4:'A#2', 7:'D3', 9:'G2', 12:'A#2', 15:'D3' }, cutoff:1400 },
    { notes: { 4:'G2', 7:'G2', 12:'G2', 15:'G2' } },
    'What happens to the tune?', 'Hum along with the bass in A. Listen for how many different pitches you need in B.',
    ['It climbs higher', 'It turns upside down', 'It repeats one pitch'], 2,
    'Try holding the opening pitch through B. Do any bass notes move away from it?',
    'B stays on G2 for all six notes. The rhythm still outlines the same two phrases.');

  add('accents', 'midtown', 104,
    { rows: { bd:pulse, cp:backbeat, ac:[1, 9] }, notes: { 3:'D2', 7:'A2', 11:'F2', 15:'A2' }, cutoff:700 },
    { rows: { ac:backbeat } },
    'Which beats get a lift in B?', 'Tap four steady beats. Listen for the kick and clap getting extra weight together.',
    ['One and three', 'Two and four', 'Only beat one'], 1,
    'Use the claps to locate beats two and four. Do the kicks under those claps get stronger or softer?',
    'The drum accents move to steps 5 and 13. Both the kick and the clap get louder on those beats.');

  add('slides', 'daybreak', 96,
    { rows: { bd:[1, 9], ch:[3, 7, 11, 15] }, notes: { 1:'D2', 2:'A2', 3:'D3', 5:'C3', 9:'A2', 10:'E3', 11:'A3', 13:'G3' }, slide:[1, 9], cutoff:1750 },
    { slide: [1, 2, 9, 10] },
    'How far does each glide reach?', 'Each kick starts a three-note climb. Count the notes joined into one continuous sound in B.',
    ['Only the last two', 'Only the first two', 'All three notes'], 2,
    'Listen for a gap just before the top note. A has one. Does B?',
    'B adds slides on steps 2 and 10. Both climbs now connect all three pitches without a new attack.');

  add('arrangement', 'horizon', 115,
    { rows: { bd:[1, 4, 7, 9, 11], cp:backbeat, ch:offbeat }, notes: { 1:'E2', 3:'B2', 6:'E3', 9:'D3', 11:'G2', 14:'B2' }, muteDrums:true },
    { muteDrums:false },
    'What arrives with the kick?', 'A starts with a bass solo. Listen to the new rhythm section in B and pick out the sounds above the kick.',
    ['Toms and a cymbal', 'Claps and hi-hats', 'Only a rim click'], 1,
    'Listen for a hand-like snap on two and four and a short tick between the beats.',
    'B brings in the full drum mix. Four offbeat hats and two backbeat claps sit above the syncopated kick.');

  globalThis.DCEarExercises = { exercises, createProject };
})();
