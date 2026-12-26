// World data: people, clans, techniques, ranks, items, missions. All names and lore are original to KAGEBOUND.
'use strict';
K.RANKS = ['Academy Student', 'Genin', 'Chunin', 'Special Jonin'];
K.RANKXP = [0, 4, 9, 15]; // level needed
K.RARITY = { Common: [.46, '#b9b3a4'], Uncommon: [.26, '#7fb58a'], Rare: [.15, '#6aa7d8'], Epic: [.08, '#b58ae0'], Legendary: [.04, '#e8b04a'], Mythic: [.01, '#e8604a'] };
K.CLANS = {
  tobari: { n: 'Tobari', r: 'Common', sub: 'Keepers of the gate', lore: 'They have opened and shut the south gate for nine generations and have never once been thanked for it.', pas: 'Guard drains 40% less when hit', mod: { guard: .6 }, tech: 'gateshut', hair: 'tousled', hc: '#5a3a26' },
  mugino: { n: 'Mugino', r: 'Common', sub: 'Barley farmers', lore: 'Slow to anger, slower to fall. Their fields feed the valley and their stubbornness exhausts it.', pas: '+20% health, food heals more', mod: { hp: 1.2, food: 1.5 }, tech: 'harvest', hair: 'spiky', hc: '#b8843a' },
  harigane: { n: 'Harigane', r: 'Uncommon', sub: 'Wire-and-needle tailors', lore: 'The finest coats in the valley are lined with twelve metres of killing wire. Alterations cost extra.', pas: '+15% melee reach', mod: { reach: 1.15 }, tech: 'reel', hair: 'bob', hc: '#6d6f86' },
  suzuka: { n: 'Suzuka', r: 'Uncommon', sub: 'Ringers of small bells', lore: 'They hear a footstep two streets away and pretend, politely, that they did not.', pas: '+25% guard-break', mod: { posture: 1.25 }, tech: 'ringstep', hair: 'long', hc: '#8c4a52' },
  yohaku: { n: 'Yohaku', r: 'Rare', sub: 'The blank page', lore: 'Paper-makers whose best work has nothing written on it. Their enemies tend to attack the wrong one.', pas: 'Techniques cost 15% less chakra', mod: { cost: .85 }, tech: 'blankpage', hair: 'long', hc: '#d8d4cc' },
  kagerou: { n: 'Kagerou', r: 'Rare', sub: 'Heat over the road', lore: 'On hot days travellers see a Kagerou where none is standing. On cold days, travellers are robbed.', pas: '+8% speed, longer dodge', mod: { spd: 1.08, dodge: 1.3 }, tech: 'haze', hair: 'tousled', hc: '#c4683a' },
  omori: { n: 'Omori', r: 'Epic', sub: 'The heavy house', lore: 'An Omori child breaks four chairs before learning to carry their own weight. Then they learn to lend it.', pas: '+18% melee damage', mod: { atk: 1.18 }, tech: 'heavysky', hair: 'spiky', hc: '#35313c' },
  hoshikuzu: { n: 'Hoshikuzu', r: 'Legendary', sub: 'Those who dug up the star', lore: 'Their ancestor found iron that fell from the sky. It has been trying to go home ever since.', pas: '+15% technique damage', mod: { jut: 1.15 }, tech: 'fallen', hair: 'long', hc: '#3a4a86' },
  fukura: { n: 'Fukura', r: 'Uncommon', sub: 'The bakers who rise', lore: 'Every Fukura carries a week of bread somewhere on their person. In a fight they put it on all at once.', pas: '+10% health, +10% guard-break, food heals more', mod: { hp: 1.1, posture: 1.1, food: 1.4 }, tech: 'risen', hair: 'short', hc: '#a8703a' },
  yoiyami: { n: 'Yoiyami', r: 'Rare', sub: 'Lamplighters', lore: 'They light the village lamps, and they own everything the lamps throw on the ground.', pas: '+10% technique damage, +10% guard-break', mod: { jut: 1.1, posture: 1.1 }, tech: 'pinned', hair: 'lowtail', hc: '#2a2834' },
  kokoroe: { n: 'Kokoroe', r: 'Epic', sub: 'The letter-readers', lore: 'Postmasters who never open your mail. They have never needed to.', pas: '+15% chakra, techniques cost 8% less', mod: { ck: 1.15, cost: .92 }, tech: 'borrowed', hair: 'layered', hc: '#c9b27a' },
  miharu: { n: 'Miharu', r: 'Legendary', sub: 'The house that watches', lore: 'Their eyes keep a second, slower clock. They are feared, they know it, and they practise the look in mirrors.', pas: '+8% speed, +10% technique damage', mod: { spd: 1.08, jut: 1.1 }, tech: 'slowclock', hair: 'windswept', hc: '#191820' },
  utsuro: { n: 'Utsuro', r: 'Mythic', sub: 'The hollow ones', lore: 'Born with room inside. The old weather-beasts of Tsuzura look at an Utsuro the way you look at a house for rent.', pas: '+25% chakra and regeneration', mod: { ck: 1.25, reg: 1.25 }, tech: 'choir', hair: 'twintails', hc: '#e6e2ee' }
};
// el: element. t: behaviour. sg: hand-seal sequence. All behaviour lives in combat.js
K.JUTSU = {
  ember: { n: 'Ember Lanterns', el: 'fire', t: 'homing', cost: 18, cd: 5, dmg: 13, sg: [1, 4], d: 'Three paper lanterns drift out, pick a target and burst.', lv: 1, price: 0 },
  gale: { n: 'Gale Step', el: 'wind', t: 'dash', cost: 14, cd: 4, dmg: 20, sg: [2], d: 'Cross the distance in one cut of wind, passing through anyone in the way.', lv: 1, price: 0 },
  rampart: { n: 'Stone Teeth', el: 'earth', t: 'spikes', cost: 24, cd: 8, dmg: 24, sg: [3, 5, 1], d: 'A row of stone erupts forward and throws people into the air.', lv: 2, price: 120 },
  coil: { n: 'River Coil', el: 'water', t: 'ring', cost: 22, cd: 9, dmg: 14, sg: [4, 2], d: 'A ring of water sweeps around you, knocks foes back and closes small wounds.', lv: 2, price: 120 },
  needle: { n: 'Thunder Needle', el: 'lightning', t: 'beam', cost: 30, cd: 9, dmg: 36, sg: [5, 1, 3], d: 'One bright line, too quick to dodge. Pierces everything on it.', lv: 4, price: 260 },
  paper: { n: 'Paper Stand-In', el: 'none', t: 'decoy', cost: 16, cd: 10, dmg: 0, sg: [2], d: 'For a moment, the next blow strikes a paper figure and you step out behind the attacker.', lv: 1, price: 90 },
  gateshut: { n: 'Gate Shut', el: 'clan', t: 'barrier', cost: 22, cd: 14, dmg: 12, sg: [1, 3], d: 'Nothing passes for three seconds, then the gate slams outward.' },
  harvest: { n: 'Second Harvest', el: 'clan', t: 'regen', cost: 26, cd: 20, dmg: 0, sg: [4, 4], d: 'Recover 40% health over eight seconds.' },
  reel: { n: 'Wire Reel', el: 'clan', t: 'pull', cost: 18, cd: 8, dmg: 12, sg: [5, 2], d: 'Hook everyone in front and drag them to your feet.' },
  ringstep: { n: 'Ringing Step', el: 'clan', t: 'stun', cost: 22, cd: 12, dmg: 10, sg: [2, 5], d: 'Stamp once. The sound leaves nearby enemies stunned.' },
  blankpage: { n: 'Blank Page', el: 'clan', t: 'copies', cost: 26, cd: 16, dmg: 0, sg: [3, 2], d: 'Two paper copies step out of you. Enemies attack them instead.' },
  haze: { n: 'Heat Haze', el: 'clan', t: 'veil', cost: 22, cd: 16, dmg: 0, sg: [1, 2], d: 'Vanish for five seconds. Your next strike from the haze does triple damage.' },
  heavysky: { n: 'Heavy Sky', el: 'clan', t: 'slam', cost: 30, cd: 14, dmg: 38, sg: [3, 3, 1], d: 'Leap, borrow the weight of the hill, and land.' },
  fallen: { n: 'Fallen Iron', el: 'clan', t: 'meteor', cost: 38, cd: 18, dmg: 58, sg: [5, 4, 1], d: 'Call the star back down. It arrives where your enemy is standing.' },
  risen: { n: 'Fresh From The Oven', el: 'clan', t: 'grow', cost: 30, cd: 24, dmg: 0, sg: [3, 4], d: 'Ten seconds at nearly twice your size. Longer reach, heavier fists, and your landings shake the street.' },
  pinned: { n: 'Lamplight Pins', el: 'clan', t: 'pin', cost: 24, cd: 13, dmg: 6, sg: [2, 4], d: 'Your shadow runs out ahead of you and holds every shadow it touches still.' },
  borrowed: { n: 'Borrowed Hands', el: 'clan', t: 'mind', cost: 34, cd: 20, dmg: 0, sg: [5, 2, 4], d: 'Address an enemy like a letter. For nine seconds they are delivered to your side.' },
  slowclock: { n: 'The Slow Clock', el: 'clan', t: 'watch', cost: 30, cd: 24, dmg: 0, sg: [1, 5], d: 'Your eyes open their second lid. For ten seconds you slip out of half the blows aimed at you, and enemies move like people in a dream.' },
  choir: { n: 'Hollow Choir', el: 'clan', t: 'choir', cost: 34, cd: 24, dmg: 0, sg: [1, 5, 2], d: 'Let something in for ten seconds: faster, stronger, and each hit heals.' }
};
K.ELC = { fire: [1, .5, .2], wind: [.65, 1, .82], earth: [.82, .66, .45], water: [.4, .72, 1], lightning: [1, .92, .5], none: [.95, .93, .85], clan: [.88, .7, 1] };
K.ITEMS = {
  potato: { n: 'Roast sweet potato', d: 'Heals 40. Best eaten while Donko is asleep and cannot overcharge you.', price: 8, heal: 40 },
  tonic: { n: 'Bitter tonic', d: 'Restores 60 chakra. Tastes like a lecture.', price: 14, ck: 60 },
  herb: { n: 'Moonwort', d: 'A pale herb from the east wood. The clinic always wants more.', price: 0 },
  bell: { n: 'Clay bell', d: 'A gift. It makes a dull, friendly sound.', price: 20, gift: 8 },
  ribbon: { n: 'Dyed ribbon', d: 'A gift from the Harigane shop.', price: 30, gift: 12 },
  blade: { n: 'Runner\'s blade', d: 'A plain short sword. Changes your combo to blade work.', price: 90, weapon: 1 }
};
const G_ = (...a) => Object.fromEntries(a.map(x => [x, 1]));
// The cast. traits drive the simulation; look drives the model.
K.PEOPLE = {
  tamaki: { n: 'Tamaki Isurugi', role: 'Gatekeeper\'s daughter', canon: 1, power: 11, grow: 1.0, brave: .95, home: 'gatehouse', clan: 'tobari', voice: 'loud',
    bio: 'Sixteen, half deaf in her left ear, and convinced she will ring the Great Bell that has been silent for forty years. Keeps a ledger of everyone she owes an apology.',
    look: { sex: 'F', hair: 'bob', hairCol: '#a3492c', tipCol: '#e0954a', eyeCol: '#4f9a5a', outfit: 'B', top: '#d8a032', trim: '#f3e6c4', bottom: '#5b3a2c', shoes: '#3b2a22', accent: '#2f7f78', metal: '#c89a4a', height: .97, eyes: .4, gear: G_('scarf', 'sash', 'bracers', 'shins', 'bells') } },
  itsuki: { n: 'Itsuki Harigane', role: 'Heir to the tailor house', power: 14, grow: .85, brave: .7, home: 'tailor', clan: 'harigane', voice: 'polite',
    bio: 'Immaculate manners, sells tickets to his own duels, and has never told Tamaki that her stubbornness frightens him.',
    look: { sex: 'M', hair: 'spiky', hairCol: '#59607c', tipCol: '#aab3cf', eyeCol: '#8a62b8', outfit: 'B', top: '#4a3f63', trim: '#e9e4f0', bottom: '#2a2838', shoes: '#1f1c26', accent: '#b9a6d8', metal: '#b9bfce', height: 1.0, jaw: -.3, gear: G_('coat', 'sash', 'lapel', 'bracers') } },
  gen: { n: 'Gennosuke Oda', role: 'Apprentice medic', power: 8, grow: .6, brave: .35, home: 'clinic', clan: 'mugino', voice: 'nervous',
    bio: 'The best healer of his year. Faints at the sight of blood, which he describes as a scheduling problem.',
    look: { sex: 'M', hair: 'tousled', hairCol: '#6b4a2f', eyeCol: '#5c7f9e', outfit: 'A', top: '#dfe4dc', trim: '#6f9a86', bottom: '#4a5a52', shoes: '#40352c', accent: '#6f9a86', height: 1.04, build: .5, gear: G_('sash', 'strap', 'pouch', 'shins') } },
  donko: { n: 'Old Donko', role: 'Sells sweet potatoes', power: 60, grow: 0, brave: 1, home: 'stallback', clan: 'omori', voice: 'gruff',
    bio: 'Nobody asks why a potato seller has a warrant from four nations. She trains Tamaki when awake.',
    look: { sex: 'F', hair: 'bob', hairCol: '#d9d6d2', eyeCol: '#7a5a3a', skin: '#e2b592', outfit: 'A', top: '#7a4a3a', trim: '#d8c7a0', bottom: '#4a3a34', shoes: '#33271f', accent: '#c9762f', height: .93, build: .6, eyes: -.6, gear: G_('sash', 'lapel', 'strap') } },
  saeko: { n: 'Warden Saeki Murakumo', role: 'Leader of Suzunari', power: 48, grow: .1, brave: .9, home: 'hall', clan: 'suzuka', voice: 'dry',
    bio: 'Runs the village on tea and disappointment. Was in the tower the night the Great Bell went silent.',
    look: { sex: 'F', hair: 'long', hairCol: '#23303a', tipCol: '#4d7d86', eyeCol: '#c79a3c', outfit: 'A', top: '#234b52', trim: '#e8e0c8', bottom: '#1f2a30', shoes: '#1f1c1c', accent: '#b23f34', metal: '#d8aa50', height: 1.06, gear: G_('coat', 'sash', 'lapel', 'pauldrons', 'headband') } },
  ayame: { n: 'Rin Yohaku', role: 'Scroll seller', power: 16, grow: .2, brave: .4, home: 'scrolls', clan: 'yohaku', voice: 'dreamy', shop: 'scrolls',
    bio: 'Sells techniques by weight. Will not discuss which customers never came back for a refund.',
    look: { sex: 'F', hair: 'long', hairCol: '#dcd8d2', eyeCol: '#8fa7b8', outfit: 'A', top: '#efe9dc', trim: '#9b3f36', bottom: '#59423e', shoes: '#33271f', accent: '#9b3f36', gear: G_('sash', 'scroll', 'lapel') } },
  hajime: { n: 'Hajime Harigane', role: 'Tailor and smith', power: 22, grow: .1, brave: .5, home: 'tailor', clan: 'harigane', voice: 'polite', shop: 'tailor',
    bio: 'Itsuki\'s father. Measures everyone he meets, out loud.',
    look: { sex: 'M', hair: 'tousled', hairCol: '#4a4c5c', eyeCol: '#6a6a7a', outfit: 'A', top: '#3f4a63', trim: '#cfc6b0', bottom: '#2a2838', shoes: '#1f1c26', accent: '#8a3a44', height: 1.03, build: .3, gear: G_('sash', 'lapel') } },
  shiori: { n: 'Doctor Shiori', role: 'Runs the clinic', power: 18, grow: 0, brave: .5, home: 'clinic', clan: 'mugino', voice: 'dry', shop: 'clinic',
    bio: 'Has stitched every fighter in the village at least twice and keeps a chart ranking their complaints.',
    look: { sex: 'F', hair: 'bob', hairCol: '#33405a', eyeCol: '#4a6a8a', outfit: 'A', top: '#f0f0ea', trim: '#7aa39a', bottom: '#51605e', shoes: '#40352c', accent: '#7aa39a', gear: G_('sash') } },
  goro: { n: 'Goro Isurugi', role: 'Gatekeeper', power: 24, grow: 0, brave: .8, home: 'gatehouse', clan: 'tobari', voice: 'gruff',
    bio: 'Tamaki\'s father. Worries at great length about the hinges so as not to mention his daughter.',
    look: { sex: 'M', hair: 'spiky', hairCol: '#7a3a26', eyeCol: '#5a7a4a', skin: '#d9a884', outfit: 'A', top: '#5b3a2c', trim: '#d8c7a0', bottom: '#33302c', shoes: '#2a2320', accent: '#2f7f78', height: 1.08, build: .9, muscle: .8, gear: G_('sash', 'strap', 'shins', 'bracers', 'headband') } },
  kohaku: { n: 'Captain Kohaku', role: 'Runs the training ground', power: 34, grow: .1, brave: .9, home: 'academy', clan: 'kagerou', voice: 'loud',
    bio: 'Teaches forty children to throw knives and has, somehow, all ten fingers.',
    look: { sex: 'M', hair: 'tousled', hairCol: '#c4683a', eyeCol: '#b8863a', outfit: 'A', top: '#5d6b45', trim: '#d8d0b0', bottom: '#36402c', shoes: '#2a2320', accent: '#c4683a', height: 1.05, muscle: .7, gear: G_('lapel', 'sash', 'headband', 'bracers', 'shins', 'pauldrons') } }
};
K.BOSS = { n: 'Renzaburo the Collector', power: 40, look: { sex: 'M', hair: 'long', hairCol: '#1c1a22', tipCol: '#7a2430', eyeCol: '#d8b04a', skin: '#e6c4ac', outfit: 'A', top: '#2b2530', trim: '#7a2430', bottom: '#1c1a22', shoes: '#15131a', accent: '#d8b04a', metal: '#d8b04a', height: 1.22, build: .7, muscle: 1, shoulders: .8, gear: G_('coat', 'pauldrons', 'sash', 'strap', 'bracers', 'shins', 'sword') } };
K.FOES = {
  thug: { n: 'Unpaid Bruiser', hp: 70, dmg: 8, spd: 4.4, xp: 16, ryo: 7, look: { sex: 'M', hair: 'spiky', hairCol: '#3a3432', outfit: 'A', top: '#5a4c42', trim: '#8a7a62', bottom: '#38332e', accent: '#7a2430', build: .6, muscle: .4, gear: G_('mask', 'sash', 'bracers', 'shins', 'strap') } },
  blade: { n: 'Unpaid Bladehand', hp: 85, dmg: 12, spd: 5.2, xp: 24, ryo: 11, weapon: 1, look: { sex: 'F', hair: 'bob', hairCol: '#2a2630', outfit: 'B', top: '#3f3540', trim: '#6a5a62', bottom: '#2a262c', accent: '#7a2430', gear: G_('mask', 'sash', 'bracers', 'shins', 'headband') } },
  caster: { n: 'Unpaid Bookkeeper', hp: 60, dmg: 11, spd: 4, xp: 28, ryo: 13, cast: 1, look: { sex: 'M', hair: 'tousled', hairCol: '#54505c', outfit: 'A', top: '#4a3f4c', trim: '#b8a878', bottom: '#2a262c', accent: '#b8a878', gear: G_('mask', 'coat', 'scroll', 'sash') } }
};
K.MISSIONS = { // templates
  parcel: { rk: 'D', n: 'Carry a parcel', xp: 40, ryo: 25, rep: 2 }, herbs: { rk: 'D', n: 'Gather moonwort', xp: 50, ryo: 30, rep: 2, need: 5 }, run: { rk: 'C', n: 'Rooftop relay', xp: 70, ryo: 40, rep: 3 },
  hunt: { rk: 'C', n: 'Break up a camp', xp: 95, ryo: 65, rep: 4 }, rescue: { rk: 'B', n: 'Merchant in trouble', xp: 130, ryo: 90, rep: 6 }, boss: { rk: 'A', n: 'The Collector', xp: 420, ryo: 300, rep: 15 }
};
K.SKILLS = { vigor: ['Vigor', '+12 max health'], flow: ['Flow', '+10 max chakra, faster recovery'], force: ['Force', '+6% melee damage'], craft: ['Craft', '+6% technique damage'], feet: ['Feet', '+3% speed, cheaper wall-running'] };
// spoken lines by voice; {p} player name
K.LINES = {
  tamaki: { cold: ['Oh. It\'s you. I had you in the ledger under "sorry", but I crossed it out.', 'I\'m busy being better than you. Come back tomorrow.'], meet: ['WHAT? Oh, hi! Stand on my right side, the left ear is mostly decoration.', 'You\'re new! I\'m Tamaki. I\'m going to ring that bell. Yes, THAT one. Stop laughing.'], warm: ['{p}! Good. I owe four apologies today and I need a witness.', 'I fell out of a tree this morning, but in a very advanced way.'], dear: ['If the bell ever rings and I\'m not there, it was you, and I will be furious. And proud. Mostly furious.', 'Dad says you\'re a good influence. I said "on who?" and he went to check the hinges.'] },
  itsuki: { cold: ['How lovely to see you leaving.', 'I would insult you, but I charge for that.'], meet: ['A pleasure. Tickets to my next duel are six mon, five if you clap.', 'Do forgive the wire. It is only dangerous if you move.'], warm: ['Between us, Miss Isurugi has cracked two of my ribs. I sent her flowers. She ate one.', 'You fight well. It is terribly inconvenient.'], dear: ['I practise losing in the mirror. Gracefully. In case she ever wins and looks at me to see how I took it.', 'You are the only person I do not bill.'] },
  gen: { cold: ['P-please don\'t hit me, I bruise administratively.'], meet: ['Hello! If you are bleeding, could you do it facing away from me?', 'I\'m Gen. I\'m a medic. Yes, I know. Everyone says that.'], warm: ['I treated a splinter yesterday and stayed conscious for ALL of it.', 'Tamaki says I\'m brave. She also says she can fly, so.'], dear: ['When you go out there, count your fingers and toes and bring me the same number back.'] },
  donko: { cold: ['Potatoes are extra for you.'], meet: ['Mm. Buy a potato or be quiet. Both is best.', 'I\'m not asleep. I\'m listening to the coals.'], warm: ['That girl hits the bell as if it owes her money. It does not. Bells like to be asked.', 'You stand like someone who has been hit properly. Good.'], dear: ['I was somebody once. It was loud. Potatoes are better.'] },
  dry: { cold: ['I have read your file. I was hoping it was fiction.'], meet: ['If this is about the bell, the answer is no. If it is about tea, sit.', 'The village is standing. That is my entire report.'], warm: ['You have become useful. Do not let it affect your sleep.'], dear: ['The night the bell stopped, I was holding the rope. Nobody else living knows that.'] },
  gruff: { cold: ['Hmph.'], meet: ['Mind the gate. It bites.', 'Hinges are fine. Everything is fine.'], warm: ['She talks about you at supper. Loudly. I hear it through the wall.'], dear: ['If my girl does something foolish, do it next to her, would you.'] },
  polite: { cold: ['We are closed. To you.'], meet: ['Forty-one across the shoulders. Forgive me. Habit.', 'Welcome, welcome. Please bleed only on the darker fabrics.'], warm: ['My son laughs more since the two of you began breaking things.'], dear: ['I made this lining for my own boy. I think it would hold for you too.'] },
  dreamy: { cold: ['Ah. The page I tore out.'], meet: ['Every scroll here is happy. Some are a little too happy.', 'Do you want something loud, or something true?'], warm: ['I dreamed you bought the lightning one. It was a good dream. There was a crater.'], dear: ['I left one page blank for you. Do not fill it in a hurry.'] },
  loud: { cold: ['OUT of my training ground.'], meet: ['Posts are over there! Hit them until one of you learns something!', 'Run on the trees! The ground is for people with nowhere to be!'], warm: ['Your footwork is less terrible! I told the children!'], dear: ['I would put you in front of my students. As an example! A GOOD one!'] },
  villager: { cold: ['...'], meet: ['Lovely weather, if you like weather.', 'They say the bell will ring again. They have said it for forty years.', 'Did you see someone run across my roof?', 'The moonwort is out in the east wood. So are other things.', 'My cousin owes the Unpaid money. It was four mon. Now it is a house.'], warm: ['You are the one from the board, aren\'t you? Thank you.', 'My children play at being you. They argue about who has to be the bandit.'], dear: ['There is always a bowl for you here.'] }
};
