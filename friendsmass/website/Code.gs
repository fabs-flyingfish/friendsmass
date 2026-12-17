/**
 * Friendsmas 2026 RSVP backend.
 * Paste this into Extensions > Apps Script in your RSVP Google Sheet,
 * (Updated 11 Dec: adds the TBC pop-up and 'Change my dish'.)
 * then Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
 */
const SHEET_NAME = 'RSVPs';
// Slots per dish category. Change the numbers here if you want more or fewer.
const SLOTS = { meat: 2, veg: 2, side: 4, dessert: 2, snack: 3 };

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(['Time', 'Name', 'Coming', 'Category', 'Dish', 'Car', 'Car reg']);
    sh.setFrozenRows(1);
  }
  return sh;
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// The website reads the guest list from here.
function doGet() {
  const v = sheet_().getDataRange().getValues();
  v.shift();
  const guests = v.filter(r => String(r[1]).trim()).map(r => ({
    name: String(r[1]).trim(),
    rsvp: String(r[2]).trim().toLowerCase(),
    cat: String(r[3]).trim(),
    dish: String(r[4]).trim()
  }));
  return out_({ ok: true, guests: guests, slots: SLOTS });
}

// The website sends each RSVP here. Slots are checked under a lock,
// so two people can't grab the last slot at the same time.
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    // TBC pop-up and 'Change my dish': update someone already on the list.
    if (d.action === 'dish') {
      const who = String(d.name || '').trim().toLowerCase();
      const newDish = String(d.dish || '').trim().slice(0, 60);
      const newCat = String(d.cat || '');
      if (!who || !newDish) return out_({ ok: false, error: 'missing' });
      if (newCat && !SLOTS[newCat]) return out_({ ok: false, error: 'pick' });
      const sh0 = sheet_();
      const v0 = sh0.getDataRange().getValues();
      let r0 = -1;
      for (let i = 1; i < v0.length; i++) {
        if (String(v0[i][1]).trim().toLowerCase() === who) r0 = i + 1;
      }
      if (r0 < 0) return out_({ ok: false, error: 'notfound' });
      // Changing dish type: check there's still a free slot (not counting their own).
      if (newCat && newCat !== v0[r0 - 1][3]) {
        let taken = 0;
        for (let i = 1; i < v0.length; i++) {
          if (i + 1 !== r0 && String(v0[i][2]).toLowerCase() === 'yes' && v0[i][3] === newCat) taken++;
        }
        if (taken >= SLOTS[newCat]) return out_({ ok: false, error: 'full', cat: newCat });
        sh0.getRange(r0, 4).setValue(newCat);
      }
      sh0.getRange(r0, 5).setValue(newDish); // car details are left as they are
      return out_({ ok: true, updated: true });
    }
    const name = String(d.name || '').trim().slice(0, 40);
    const rsvp = ['yes', 'maybe', 'no'].indexOf(d.rsvp) > -1 ? d.rsvp : '';
    if (!name || !rsvp) return out_({ ok: false, error: 'missing' });
    const cat = rsvp === 'yes' ? String(d.cat || '') : '';
    if (rsvp === 'yes' && !SLOTS[cat]) return out_({ ok: false, error: 'pick' });
    const dish = rsvp === 'yes' ? String(d.dish || '').trim().slice(0, 60) : '';
    if (rsvp === 'yes' && !dish) return out_({ ok: false, error: 'dish' });
    const car = rsvp === 'yes' && !!d.car;
    const reg = car ? String(d.reg || '').trim().toUpperCase().slice(0, 10) : '';

    const sh = sheet_();
    const v = sh.getDataRange().getValues();
    let row = -1; // same name again = update their answer
    for (let i = 1; i < v.length; i++) {
      if (String(v[i][1]).trim().toLowerCase() === name.toLowerCase()) row = i + 1;
    }
    if (cat) {
      let taken = 0;
      for (let i = 1; i < v.length; i++) {
        if (i + 1 !== row && String(v[i][2]).toLowerCase() === 'yes' && v[i][3] === cat) taken++;
      }
      if (taken >= SLOTS[cat]) return out_({ ok: false, error: 'full', cat: cat });
    }
    const vals = [new Date(), name, rsvp, cat, dish, car ? 'Yes' : 'No', reg];
    if (row > 0) sh.getRange(row, 1, 1, 7).setValues([vals]);
    else sh.appendRow(vals);
    return out_({ ok: true, updated: row > 0 });
  } finally {
    lock.releaseLock();
  }
}
