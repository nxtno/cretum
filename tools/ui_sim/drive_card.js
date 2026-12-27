// Cretum for BlackBerry 10, made by nxtno. MIT license.
// The Sunday routine as a card above the Hub (Card.qml), in its own engine like in its own process.
function ok(c, m) { if (!c) { throw new Error("check: " + m); } }
function disk() { return storage.load("private", "kakeibo.json"); }
var y = Logic.todayKey(), n, other;
Logic.loadState(""); Logic.setupDone(); Logic.state.income = 1000; storage.save("private", "kakeibo.json", Logic.stateJson());
reopen(); ok(!fresh && reminder.closings() == 0, "the first message starts nothing twice");
reopen(); Application.sceneChanged(card);
ok(!locked && !lockScreen.isOpen && routine.step == 1 && routine.content.visible && Logic.state.income == 1000, "the routine is open at once");
// booking and income in the card
routine.bookDay(y); ok(bookSheet.isOpen, "booking opens"); bookPage.amountText = "12"; bookPage.pick("Tanken"); bookPage.save();
ok(!bookSheet.isOpen && JSON.parse(disk()).bookings.length == 1, "booked");
routine.editIncome(0); incomePage.amountText = "50"; incomePage.titleBar.acceptAction.triggered(); ok(!incomeSheet.isOpen && JSON.parse(disk()).incomes.length == 1, "income");
// the app saved something in the meantime: it is not overwritten, the second try works
other = JSON.parse(disk()); other.income = 2000; storage.save("private", "kakeibo.json", JSON.stringify(other));
routine.bookDay(y); bookPage.amountText = "7"; bookPage.pick("Tanken"); bookPage.save(); ok(bookSheet.isOpen && JSON.parse(disk()).income == 2000 && Logic.state.bookings.length == 1, "data of the app kept");
bookPage.save(); ok(!bookSheet.isOpen && JSON.parse(disk()).bookings.length == 2 && JSON.parse(disk()).income == 2000, "second try");
// no space left
storage.fill(true); routine.bookDay(y); bookPage.amountText = "9"; bookPage.pick("Tanken"); bookPage.save(); ok(bookSheet.isOpen && Logic.state.bookings.length == 2, "taken back"); storage.fill(false); bookPage.cancelled(); ok(!bookSheet.isOpen, "closed");
// closing at the first step, and through all steps to the end
routine.titleBar.dismissAction.triggered(); ok(reminder.closings() == 1, "closed with the button");
for (n = 0; n < 6 && routine.step < 6; n++) { routine.next(); } ok(routine.step == 6, "last step"); routine.vorsatzText = "Tee"; routine.next();
ok(reminder.closings() == 2 && !finishing && JSON.parse(disk()).months, "done, saved and closed " + reminder.closings()); ok(disk() == savedText && disk().indexOf("Tee") > 0, "resolution saved");
// the next message in the same process, now with a PIN
Logic.setPin("1234", "1234"); store(); reopen(); ok(locked && lockScreen.isOpen && !routine.content.visible && routine.step == 1, "PIN first");
function keys(text) { for (var k = 0; k < text.length; k++) { lockScreen.body.keyListeners[0].keyPressed({ key: text.charCodeAt(k) }); } }
var enter = { key: 0xF00D }, back = { key: 0xF008 }, TT = TouchType, ls = lockScreen;
ok(!ls.padOpen && Application.focused === ls.body, "ready for the keyboard, keys on the display closed"); keys("vv"); ok(ls.entered == "99" && Logic.pinShown(ls.entered, ls.seen) == "●●", "only dots"); ls.body.keyListeners[0].keyPressed(back); ok(ls.entered == "9", "one digit less"); ls.body.keyListeners[0].keyPressed(enter); ok(ls.entered == "" && ls.message == "Falsche PIN." && locked, "wrong PIN");
ls.follow(TT.Down, 900); ls.follow(TT.Move, 860); ok(!ls.padOpen, "too short"); ls.follow(TT.Move, 700); ok(ls.padOpen && ls.swiped, "a swipe up opens the keys"); ls.follow(TT.Down, 700); ls.type("5"); keys("w"); ok(ls.entered == "51" && ls.message == "", "both together"); ls.follow(TT.Move, 900); ok(!ls.padOpen && ls.entered == "51", "a swipe down closes them"); ls.clear();
ok(!lockScreen.attempt("9999") && locked, "wrong PIN"); lockScreen.left(); ok(reminder.closings() == 3, "closed without the PIN");
keys("wer"); ok(locked, "not yet"); keys("s"); ok(!locked && !lockScreen.isOpen && routine.content.visible, "open");
device.setOption("lockAfter", 0); device.setOption("lockAsleep", 1); Application.asleep(); ok(locked && lockScreen.isOpen && !routine.content.visible, "locked with the display"); Application.awake(); ok(leftAt == 0 && asking, "awake");
reopen(); ok(lockScreen.isOpen && locked, "still locked"); lockScreen.attempt("1234"); Logic.removePin(); store();
return "OK";
