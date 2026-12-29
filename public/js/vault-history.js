// Corrects one entry of a vault card's history and works out everything after it.
// Used by both the app and the server (server.js), so the two always agree.
//
// history: [{ _id, before, delta, kind }], oldest first
// change:  { amount?, note? }, or null to delete the entry
// Returns { history, balance, lowest }, or null if the entry is not there.
// lowest is the smallest balance along the way: below zero means the change is impossible.
//
// 'edit' entries are balances the user typed in, so they keep their balance
// (not their difference) when something before them is corrected.
function amendVaultHistory(history, entryId, change) {
  const round = n => Math.round(n * 100) / 100;
  if (!history.some(h => String(h._id) === String(entryId))) return null;

  let balance = history[0].before;
  let lowest = 0;
  const result = [];

  for (const entry of history) {
    const next = { ...entry };
    let after = round(entry.kind === 'edit' ? entry.before + entry.delta : balance + entry.delta);

    if (String(entry._id) === String(entryId)) {
      if (!change) continue;
      if (change.note !== undefined) next.note = change.note;
      if (change.amount !== undefined) {
        const corrected = entry.kind === 'edit' ? change.amount
          : balance + (entry.kind === 'withdraw' ? -change.amount : change.amount);
        if (round(corrected) !== after) next.amended = true;
        after = round(corrected);
      }
    }

    next.before = balance;
    next.delta = round(after - balance);
    balance = after;
    lowest = Math.min(lowest, balance);
    result.push(next);
  }
  return { history: result, balance, lowest };
}

if (typeof module !== 'undefined') module.exports = { amendVaultHistory };
