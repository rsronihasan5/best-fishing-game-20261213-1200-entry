// Achievements: quiet honours pinned inside the ledger cover.
export const ACHIEVEMENTS = [
  { id:'first',    name:'First Entry',      text:'Land your first fish',            test:(s) => s.totalCatches >= 1 },
  { id:'ten',      name:'A Page of Fish',   text:'Land 10 fish',                    test:(s) => s.totalCatches >= 10 },
  { id:'fifty',    name:'Half a Hundred',   text:'Land 50 fish',                    test:(s) => s.totalCatches >= 50 },
  { id:'century',  name:'The Century',      text:'Land 100 fish',                   test:(s) => s.totalCatches >= 100 },
  { id:'codex12',  name:'Naturalist',       text:'Record 12 species in the codex',  test:(s) => Object.keys(s.codex).length >= 12 },
  { id:'codex24',  name:'Field Scholar',    text:'Record 24 species in the codex',  test:(s) => Object.keys(s.codex).length >= 24 },
  { id:'codex36',  name:'Complete Coast',   text:'Record all 36 species',           test:(s) => Object.keys(s.codex).length >= 36 },
  { id:'big10',    name:'Heavy Page',       text:'Land a fish of 10 kg+',           test:(s) => s.bestKg >= 10 },
  { id:'big30',    name:'Boat-Tower',       text:'Land a fish of 30 kg+',           test:(s) => s.bestKg >= 30 },
  { id:'rich',     name:'Solvent',          text:'Hold 1,000 coin at once',         test:(s) => s.coin >= 1000 },
  { id:'rival3',   name:'Ladder Climber',   text:'Pass 3 rivals on the ladder',     test:(s) => s.rivalRank >= 3 },
  { id:'rival8',   name:'Ledger Keeper',    text:'Top the rival ladder',            test:(s) => s.rivalRank >= 8 },
  { id:'streak6',  name:'Hot Hands',        text:'Hook 6 in a row',                 test:(s) => s.bestStreak >= 6 },
  { id:'release',  name:'River\'s Friend',  text:'Release 10 fish',                 test:(s) => s.totalReleases >= 10 },
  { id:'legend',   name:'Legend Touched',   text:'Land a Legendary fish',           test:(s) => s.legendary >= 1 },
  { id:'lakes',    name:'Seven Lakes',      text:'Hold permits for every lake',     test:(s) => s.permits.length >= 6 },
];
export function checkAchievements(state) {
  const fresh = [];
  for (const a of ACHIEVEMENTS) {
    if (!state.achievements.includes(a.id) && a.test(state)) {
      state.achievements.push(a.id);
      fresh.push(a);
    }
  }
  return fresh;
}
