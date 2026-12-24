var i;
function ok(c, m) { if (!c) throw new Error("check: " + m); }
// A page is only filled while it is open, so this opens all of them and goes back.
function visit() { var was = activeTab; for (var n = 0; n < count(); n++) { activeTab = at(n); } activeTab = was; }
// first, because deleted tiles stay alive until the end of this script and would still follow the colours
Application.sceneChanged(root); ok(tourSheet.isOpen && tourPage.number == 0, "introduction on a new phone"); tourPage.turn(-1); ok(tourPage.number == 0, "first page"); tourPage.languagePanel.show(); tourPage.languagePanel.pick("en"); tourPage.languagePanel.close(); ok(device.lang == "en" && tourPage.heading == "Welcome to Kakeibo", "language " + tourPage.heading); setLanguage("de"); tourPage.start();
tourPage.editNet(); ok(netSheet.isOpen, "net from the introduction"); netSheet.close(); for (i = 1; i < 5; i++) { tourPage.turn(1); ok(tourPage.number == i && tourPage.heading != "", "page " + i); } tourPage.turn(1); ok(!tourSheet.isOpen && Logic.state.tour.seen == 1, "introduction done");
welcomed = false; Application.sceneChanged(root); ok(!tourSheet.isOpen, "only once"); settingsPage.openTour(); ok(tourSheet.isOpen, "again from the settings"); tourPage.closed(); ok(!tourSheet.isOpen, "closed");
settingsPage.designIndex = 1; ok(device.dark && Logic.COLORS === Logic.DARK, "dark"); settingsPage.designIndex = 0; ok(!device.dark && Logic.COLORS === Logic.BRIGHT, "bright");
var y = Logic.todayKey();
Logic.state.income = 1000; store();
openBooking(0, 0); ok(bookSheet.isOpen, "book open");
bookPage.save(); ok(bookPage.message.indexOf("Betrag") == 0, "msg " + bookPage.message);
bookPage.amountText = "12,50"; bookPage.pick("Tanken"); bookPage.categories.start("Tanken"); ok(bookPage.categories.group == 0, "group"); bookPage.categories.group = 1; bookPage.categories.tiles.choose("Bahn"); ok(bookPage.category == "Bahn", "picked");
bookPage.categories.start("Bahn"); ok(bookPage.categories.group == 1, "group of category"); bookPage.pick("Tanken"); bookPage.moveDay(-1); bookPage.moveDay(1); bookPage.save();
ok(!bookSheet.isOpen && Logic.state.bookings.length == 1, "saved");
startPage.edit(Logic.state.bookings[0].id); ok(bookPage.amountText == "12,50" && Application.focused === bookPage.categories, "edit"); bookPage.cancelled(); ok(!bookSheet.isOpen, "cancel");
pocketsPage.openPocket("Alltag"); ok(pocketsPage.pushed, "pocket"); pocketsPage.openPocket("Investieren");
startPage.openTask(2); ok(activeTab === waitTab, "wish tab"); startPage.openTask(1); ok(activeTab === sundayTab, "tab");
sundayPage.startRoutine(); ok(routineSheet.isOpen && routinePage.step == 1, "routine");
var d = Logic.stepReceipts().rows[0].key; routinePage.openDay(d); ok(routinePage.dialog.shown > 0, "day dialog"); routinePage.dialog.finished(SystemUiResult.CustomButtonSelection); ok(Logic.state.noSpend[d], "marked"); routinePage.openDay(d); routinePage.dialog.finished(SystemUiResult.CustomButtonSelection); ok(!Logic.state.noSpend[d], "unmarked");
routinePage.bookDay(d); ok(bookPage.day == d, "day"); bookPage.amountText = "5"; bookPage.pick("Kino"); bookPage.save(); ok(routineSheet.isOpen, "still open");
routinePage.next(); ok(routinePage.step == 2, "2"); routinePage.editIncome(0); incomePage.amountText = "2000";
incomePage.finish(Logic.saveIncome(0, "2000", incomePage.kind, "", incomePage.day)); ok(!incomeSheet.isOpen, "income");
routinePage.editIncome(Logic.state.incomes[0].id); ok(incomePage.incomeId > 0, "income edit"); incomePage.cancelled();
routinePage.next(); routinePage.balanceText = "x"; routinePage.next(); ok(routinePage.step == 3, "bad balance stays"); routinePage.balanceText = "500"; routinePage.next(); ok(routinePage.step == 4 && Logic.state.balance.amt == 500, "4");
routinePage.next(); ok(routinePage.goalText == "320", "goal " + routinePage.goalText);
routinePage.goalText = "300"; routinePage.show(4); routinePage.next(); ok(routinePage.goalText == "300", "goal kept");
routinePage.vorsatzText = "Test"; routinePage.next(); ok(!routineSheet.isOpen, "done"); ok(Logic.sunday().done, "done2"); visit(); ok(startPage.vorsatzText == "Vorsatz: Test" && startPage.monthTitle == Logic.ymName(Logic.thisMonth()), "resolution in its row, month in the title");
visit(); sundayPage.openMonth(Logic.thisMonth()); ok(monthSheet.isOpen && !monthPage.closed, "month");
Logic.closeMonth(monthPage.month, monthPage.goalText, "gut"); monthPage.changed(); ok(!monthSheet.isOpen, "closed");
sundayPage.openMonth(Logic.thisMonth()); ok(monthPage.closed, "is closed"); monthPage.cancelled();
storage.save("", "/b.json", Logic.stateJson()); backupPage.ask("/b.json"); backupPage.apply(); ok(backupPage.message == "Sicherung geladen.", backupPage.message);
activeTab = at(0); var arrows = startPage.dates; arrows.moved(-1); arrows.moved(-1); ok(startPage.chosenDay == Logic.shiftDay(y, -14), "two weeks back"); arrows.moved(1); arrows.moved(1); ok(startPage.chosenDay == 0, "today again"); arrows.moved(1); ok(startPage.chosenDay == 0, "no future");
bookingsPage.moveMonth(-1); bookingsPage.moveMonth(1);
function goTo(page, day) { page.dates.choose(); page.dates.panel.pick(day); ok(!page.dates.panel.isOpen, "panel closed"); }
visit();
// dates: every page uses the same control
goTo(startPage, Logic.shiftDay(y, -7)); ok(startPage.chosenDay == Logic.shiftDay(y, -7), "go to week"); ok(startPage.dayHeading == Logic.dayLabel(Logic.shiftDay(y, -7)), "bookings of that day"); startPage.dates.moved(1); ok(startPage.dayHeading == "Heute", "today again"); ok(startPage.chosenDay == 0, "mark gone"); goTo(startPage, Logic.shiftDay(y, -7)); goTo(startPage, y); ok(startPage.chosenDay == 0, "back to this week");
// time travel: the whole page shows the past day, the tile stays on today, and leaving the page ends it
activeTab = at(0); var td = Logic.shiftDay(y, -7), realState = Logic.stateJson(), freeNow = startPage.freeText; goTo(startPage, td); ok(startPage.past.visible && startPage.freeHeading.indexOf("Frei am") == 0 && startPage.tasks.count() == 0 && !startPage.account.visible, "past day " + startPage.freeHeading);
cover.refresh(); ok(cover.content.at(0).at(0).at(0).text == Logic.overview().dayFree && Logic.todayKey() == y && Logic.stateJson() == realState, "tile and state stay on today"); startPage.content.at(2).book(); ok(bookPage.day == td, "plus books on the past day"); bookPage.cancelled();
for (i = 0; i < 7; i++) { var dt = startPage.weekTiles.at(i); ok(!dt.today && dt.chosen == (dt.dayKey == td) && dt.future == (dt.dayKey > td), "tile " + dt.dayKey); if (dt.chosen) { dt.gestureHandlers[0].tapped(null); ok(bookPage.day == td, "tile books on its day"); bookPage.cancelled(); } }
startPage.past.back(); ok(!startPage.past.visible && startPage.freeHeading == "Heute frei" && startPage.freeText == freeNow && startPage.chosenDay == 0, "back to today");
goTo(startPage, td); activeTab = at(1); activeTab = at(0); ok(startPage.chosenDay == 0 && !startPage.past.visible, "today after another page"); goTo(startPage, td); store(); ok(startPage.past.visible, "a change keeps the day"); Application.thumbnail(); ok(!startPage.past.visible, "today after minimizing"); Application.fullscreen();
goTo(bookingsPage, 20260203); ok(bookingsPage.month == 202602, "go to month"); goTo(bookingsPage, y); ok(bookingsPage.month == Logic.thisMonth() && bookingsPage.shownRow == 0, "go to day in list");
openBooking(0, 0); goTo(bookPage, Logic.shiftDay(y, -3)); ok(bookPage.day == Logic.shiftDay(y, -3), "go to day"); bookPage.cancelled();
// the page below takes the focus again after every sheet, otherwise keyboard swipes stop working
activeTab = at(0); var fa = startPage.swipes, had = fa.asked;
Application.sceneChanged(root); ok(fa.asked == had + 1, "focus at start"); openBooking(0, 0); bookSheet.close(); ok(fa.asked == had + 2, "focus after booking");
startPage.dates.choose(); startPage.dates.panel.leave(); ok(fa.asked == had + 3, "focus after date"); startPage.dates.choose(); startPage.dates.panel.pick(y); ok(fa.asked == had + 4, "focus after picking");
var pa = pocketsPage.content.content, hp = pa.asked; pocketsPage.focusContent(); ok(pa.asked == hp, "no focus behind a Pocket");
// swipes: one step for each finger movement, none while scrolling
activeTab = at(0); focusContent(); var area = startPage.swipes;
function swipe(a, dx, dy) { a.follow(TouchType.Down, 700, 700, 18); a.follow(TouchType.Move, 700 + dx / 2, 700 + dy / 2, 18); a.follow(TouchType.Move, 700 + dx, 700 + dy, 18); a.follow(TouchType.Up, 700 + 2 * dx, 700 + dy, 18); }
swipe(area, -300, 40); ok(indexOf(activeTab) == 1, "next page"); swipe(area, 300, 0); ok(indexOf(activeTab) == 0, "back");
swipe(area, -300, 400); swipe(area, -40, 0); ok(indexOf(activeTab) == 0, "scrolling is no swipe");
// once around without an end: every page and every segment exactly once, on the screen and on the keyboard, the focus always follows
function areaOf(o) { var i, found; if (!o) { return null; } if (o.followScreen) { return o; } if (o.content && (found = areaOf(o.content))) { return found; } for (i = 0; o.count && i < o.count(); i++) { if ((found = areaOf(o.at(i)))) { return found; } } return null; }
function screen(a, type, x) { a.touch({ touchType: type, windowX: x, windowY: 700 }); }
function keys(a, type, x) { a.eventHandlers[0].touch({ touchType: type, screenX: x, screenY: 100 }); }
function move(by, dx) { var a = areaOf(activeTab.content.top || activeTab.content); by(a, TouchType.Down, 700); by(a, TouchType.Move, 700 + dx); by(a, TouchType.Up, 700 + dx); }
function place() { return indexOf(activeTab) + "/" + (activeTab.content.parts ? activeTab.content.parts.selectedIndex : 0); }
function focused() { var a = areaOf(activeTab.content.top || activeTab.content); return Application.focused === a || (activeTab.content === bookingsPage && Application.focused === a.at(1)); }
var places = [], j, t; for (t = 0; t < count(); t++) { for (j = 0; j < (at(t).content.parts ? at(t).content.parts.count() : 1); j++) { places.push(t + "/" + j); } } ok(places.length > count() + 5, "segments counted " + places.length);
function around(by, dx, name) {
    var from = places.indexOf(place()), n = places.length, want;
    for (t = 1; t <= n; t++) { move(by, dx); want = places[(from + (dx < 0 ? t : n - t)) % n]; ok(place() == want, name + ": " + place() + " instead of " + want); ok(focused(), name + ": focus on " + want); }
}
activeTab = at(0); around(screen, -400, "screen forward"); around(screen, 400, "screen backward"); around(keys, -200, "keyboard forward"); around(keys, 200, "keyboard backward");
pocketsPage.openPocket("Alltag"); activeTab = at(1); focusContent(); ok(focused() && Application.focused !== pa, "focus on the page of a Pocket"); around(keys, -200, "with an open Pocket"); pocketsPage.pop(); ok(Application.focused === pa, "focus back on the Pockets"); activeTab = at(0);
goalsPage.segment = 1; ok(Application.focused === areaOf(goalsPage), "focus after a tap on a segment"); sidebarState = SidebarState.VisibleFull; Application.focused = null; sidebarState = SidebarState.Hidden; ok(Application.focused === area, "focus after the menu"); goalsPage.segment = 0;
bookingsPage.setFilter(Logic.makeFilter("gibtesnicht", "", 0, 0, 0)); bookingsPage.focusContent(); ok(Application.focused === areaOf(bookingsPage), "an empty list leaves the focus to the page"); bookingsPage.setFilter(Logic.makeFilter("", "", 0, 0, 0)); activeTab = at(0);
// subscriptions, their dates may lie in the future
abosPage.edit(0); ok(aboSheet.isOpen, "abo"); aboPage.save(); ok(aboPage.message == "Name fehlt.", "abo name"); aboPage.nameText = "Test"; aboPage.amountText = "9,99"; aboPage.interval = 3; aboPage.setCancel(Logic.moveDay(y, 20)); aboPage.setCancel(0); aboPage.save();
ok(!aboSheet.isOpen && Logic.state.abos.length == 1 && Logic.state.abos[0].every == 12, "abo saved"); abosPage.edit(Logic.state.abos[0].id); ok(aboPage.amountText == "9,99", "abo edit"); aboPage.finish(Logic.deleteAbo(aboPage.aboId)); ok(Logic.state.abos.length == 0, "abo deleted");
// own Pockets
pocketsPage.edit(""); ok(pocketSheet.isOpen, "pocket form"); pocketForm.nameText = "Boot"; pocketForm.shareText = "x"; pocketForm.save(); ok(pocketSheet.isOpen, "bad share"); pocketForm.shareText = "5"; pocketForm.update(); pocketForm.save(); ok(!pocketSheet.isOpen && Logic.pockets().list.length == 7, "pocket saved");
pocketsPage.openPocket("Boot"); pocketsPage.pushed.edit("Boot"); ok(pocketForm.shareText == "5" && pocketForm.own, "pocket edit"); pocketForm.nameText = "Schiff"; pocketForm.save(); ok(pocketsPage.pushed.pocket == "Schiff", "renamed");
pocketsPage.pushed.edit("Schiff"); pocketForm.finish(Logic.deletePocket("Schiff"), ""); ok(!pocketsPage.pushed && Logic.pockets().list.length == 6, "pocket deleted"); pocketsPage.edit("Reisen"); ok(!pocketForm.own, "standard Pocket"); pocketForm.cancelled();
// wish list: a bought wish opens the booking, cancelling it changes nothing
Logic.reopenMonth(Logic.thisMonth()); waitPage.edit(0); wishPage.nameText = "Lampe"; wishPage.save(); ok(wishSheet.isOpen && wishPage.message != "", "price missing"); wishPage.priceText = "80"; wishPage.day = Logic.shiftDay(y, -9); wishPage.update(); wishPage.save(); ok(!wishSheet.isOpen && Logic.wishCounts().decide == 1, "wish saved"); visit(); ok(waitPage.grid.count() == 1 && waitPage.grid.at(0).at(0).decide && waitPage.grid.at(0).at(0).title == "Lampe" && waitPage.grid.at(0).at(1).opacity == 0, "note"); waitPage.segment = 1; ok(waitPage.grid.count() == 0, "nothing done yet"); waitPage.segment = 0; waitPage.grid.at(0).at(0).tapped(); ok(wishSheet.isOpen, "a tap opens the wish"); wishSheet.close();
var wi = Logic.state.wishes[0].id, nb = Logic.state.bookings.length; waitPage.edit(wi); ok(wishPage.canBuy, "can buy"); wishPage.startBuying(); ok(bookSheet.isOpen && bookPage.amountText == "80,00" && bookPage.noteText == "Lampe" && buying == wi, "booking of the wish");
bookPage.cancelled(); ok(wishSheet.isOpen && !buying && Logic.state.wishes[0].status == "wartet", "still a wish"); wishPage.startBuying(); bookPage.pick("Kino"); bookPage.save(); ok(!bookSheet.isOpen && !wishSheet.isOpen && Logic.state.wishes[0].status == "gekauft" && Logic.state.bookings.length == nb + 1, "bought");
openBooking(0, 0); ok(bookPage.amountText == "" && bookPage.noteText == "", "empty again"); bookPage.cancelled(); waitPage.edit(wi); wishPage.finish(Logic.deleteWish(wi)); Logic.deleteBooking(Logic.state.bookings[nb].id); store();
waitPage.rules(); waitRules.daysText = "3"; waitRules.save(); ok(!rulesSheet.isOpen && Logic.state.cfg.waitDays == 3, "rules");
// goals
goalsPage.editTrip(0); tripPage.save(); ok(tripSheet.isOpen && tripPage.message != "", "name missing"); tripPage.nameText = "Tour"; tripPage.costText = "300"; tripPage.setUntil(Logic.shiftDay(y, 0)); tripPage.save(); ok(!tripSheet.isOpen && Logic.state.trips.length == 1, "trip"); goalsPage.editTrip(Logic.state.trips[0].id); tripPage.setUntil(0); tripPage.save(); ok(!Logic.state.trips[0].until, "no date"); tripPage.finish(Logic.deleteTrip(Logic.state.trips[0].id));
goalsPage.editDebt(0); debtPage.nameText = "Bank"; debtPage.restText = "200"; debtPage.rateText = "50"; debtPage.update(); debtPage.save(); ok(!debtSheet.isOpen && Logic.goals().debts.length == 3, "debt"); goalsPage.editDebt(Logic.state.debts[0].id); ok(debtPage.restText == "200,00", "debt loaded"); debtPage.finish(Logic.deleteDebt(debtPage.debtId)); ok(Logic.state.debts.length == 0, "debt deleted");
goalsPage.editFund(); ok(fundPage.monthsField.enabled && !fundPage.amountField.enabled && !fundPage.netsField.enabled, "one field at a time"); fundPage.monthsText = ""; ok(fundPage.amountField.enabled && fundPage.netsField.enabled && fundPage.monthsField.enabled, "all free"); fundPage.save(); ok(fundPage.message != "", "goal missing");
fundPage.amountText = "2500"; ok(!fundPage.monthsField.enabled && !fundPage.netsField.enabled, "amount blocks the others"); ok(fundPage.monthsField.opacity < 0.5 && fundPage.netsField.opacity < 0.5 && fundPage.amountField.opacity == 1, "greyed out"); fundPage.save(); ok(!fundSheet.isOpen && Logic.wealth().ngZiel == 2500, "amount"); goalsPage.editFund(); ok(fundPage.amountField.enabled && fundPage.amountField.text == "2500" && !fundPage.monthsField.enabled, "amount kept"); fundPage.amountText = "";
fundPage.monthsText = "4"; fundPage.save(); ok(!fundSheet.isOpen && Logic.state.cfg.ngMonths == 4, "fund");
// wealth
wealthPage.editDeposit(0); depositPage.save(); ok(depositSheet.isOpen && depositPage.message != "", "amount missing"); depositPage.amountText = "50"; depositPage.save(); ok(!depositSheet.isOpen && Logic.state.deposits.length == 1, "deposit"); wealthPage.editDeposit(Logic.state.deposits[0].id); ok(depositPage.amountText == "50,00", "deposit loaded"); depositPage.finish(Logic.deleteDeposit(depositPage.depositId)); ok(Logic.state.deposits.length == 0, "deposit deleted");
wealthPage.editAsset(2); assetPage.standText = "100"; assetPage.save(); ok(!assetSheet.isOpen && Logic.state.assets[2].stand == 100, "asset"); Logic.saveAsset(2, assetPage.nameText, ""); wealthPage.editPlan(); planPage.payoutText = "0"; planPage.save(); ok(planSheet.isOpen, "plan refused"); planPage.payoutText = "4"; planPage.save(); ok(!planSheet.isOpen, "plan"); for (i = 0; i < 4; i++) { wealthPage.segment = i; wealthPage.refresh(); } wealthPage.showMonth(Logic.addMonths(Logic.thisMonth(), -1)); wealthPage.showMonth(Logic.thisMonth());
// year
var yn = Logic.thisYear(); ok(yearPage.year == yn && yearPage.dates === undefined, "this year"); yearPage.show(yn - 1); yearPage.show(yn); var sc = yearPage.chart; sc.choose(2); yearPage.refresh(); ok(sc.chosen == 2 && sc.caption.indexOf("M") == 0, "month stays chosen"); yearPage.show(yn - 1); ok(sc.chosen == 11, "last month of an old year"); yearPage.show(yn); for (i = 0; i < 3; i++) { yearPage.segment = i; yearPage.refresh(); }
// search and filter
bookingsPage.search(); ok(filterSheet.isOpen, "filter"); filterPage.words = "zzz"; filterPage.period = 2; filterPage.changed(); ok(!filterSheet.isOpen && bookingsPage.filter.words == "zzz" && !bookingsPage.dates.backAllowed, "filter set"); bookingsPage.moveMonth(0); bookingsPage.showDay(y); ok(bookingsPage.filter.period == 0 && bookingsPage.dates.backAllowed && bookingsPage.shownRow < 0, "a day leaves the long list");
bookingsPage.search(); ok(filterPage.words == "zzz", "filter kept"); filterPage.words = ""; filterPage.period = 1; filterPage.pocket = "Reisen"; filterPage.changed(); bookingsPage.moveMonth(-1); ok(Math.floor(bookingsPage.month / 100) == Logic.thisYear() - 1, "one year back"); bookingsPage.moveMonth(1); ok(bookingsPage.month == Logic.thisMonth(), "this year again"); bookingsPage.setFilter(Logic.makeFilter("", "", 0, 0, 0));
// every segment only offers its own action
function bar(p) { return p.actions.length + p.actions[0].title; }
goalsPage.segment = 1; ok(bar(goalsPage) == "1Neue Reise", "trips"); goalsPage.actions[0].triggered(); ok(tripSheet.isOpen, "new trip"); tripSheet.close(); goalsPage.segment = 2; ok(bar(goalsPage) == "1Neue Schuld", "debts"); goalsPage.segment = 0; ok(bar(goalsPage) == "1Ziel ändern", "fund");
wealthPage.segment = 0; ok(bar(wealthPage) == "1Meilensteine", "miles"); wealthPage.segment = 2; ok(bar(wealthPage) == "1Neue Einzahlung", "deposits"); wealthPage.segment = 3; ok(bar(wealthPage) == "1Annahmen", "plan"); wealthPage.segment = 0;
// PIN: locks at every minimize, shows no amounts, keeps what was open
lock(); ok(!lockScreen.isOpen, "no lock without PIN"); settingsPage.choosePin(); pinPage.first = "12"; pinPage.second = "12"; pinPage.save(); ok(pinSheet.isOpen && pinPage.message != "", "short PIN");
pinPage.first = "2468"; pinPage.save(); ok(pinSheet.isOpen, "PINs differ"); pinPage.second = "2468"; pinPage.save(); ok(!pinSheet.isOpen && Logic.hasPin() && !locked, "PIN set");
openBooking(0, 0); Application.thumbnail(); Application.asleep(); ok(lockScreen.isOpen && locked, "locked " + [lockScreen.isOpen, locked, asking, bookSheet.isOpen]); store(); ok(locked, "still locked");
ok(!lockScreen.attempt("1111") && lockScreen.isOpen, "wrong PIN"); lockScreen.attempt("2468"); ok(!lockScreen.isOpen && !locked && bookSheet.isOpen, "unlocked"); lock(); ok(lockScreen.content.opacity == 1, "covers again"); lockScreen.attempt("2468"); bookSheet.close();
start(); ok(locked, "locked at start"); Application.sceneChanged(root); ok(lockScreen.isOpen, "asks at start");
function hidden() { var c = cover.content; return !c.at(0).at(2).visible && !c.at(1).visible && c.at(0).at(0).at(0).text == Logic.T("Gesperrt"); }   // the tile
Application.thumbnail(); ok(cover.locked && hidden(), "tile locked before the first PIN"); Application.fullscreen(); lockScreen.attempt("1111"); ok(hidden(), "wrong PIN keeps the tile locked");
lockScreen.attempt("2468"); ok(!cover.locked && !hidden(), "tile open after the first PIN"); Application.thumbnail(); ok(locked && !hidden(), "tile stays open while locked"); Application.fullscreen(); lockScreen.attempt("2468"); settingsPage.removePin(); lock(); ok(!locked, "PIN removed");
// when it locks: later, only at the start, not when the display goes off
Logic.setPin("2468", "2468"); store();
settingsPage.afterIndex = 1; Application.thumbnail(); Application.asleep(); Application.awake(); ok(!locked && leftAt > 0, "not yet"); Application.fullscreen(); ok(!locked && leftAt == 0, "back in time");
Application.thumbnail(); leftAt -= 61000; Application.fullscreen(); ok(locked && asking && leftAt == 0, "one minute"); lockScreen.attempt("2468"); Application.asleep(); leftAt -= 61000; Application.awake(); ok(locked, "display was off"); lockScreen.attempt("2468");
settingsPage.asleepOn = false; Application.asleep(); ok(leftAt == 0, "display does not count"); Application.awake(); settingsPage.asleepOn = true; settingsPage.afterIndex = 3; Application.thumbnail(); leftAt -= 1e9; Application.fullscreen(); ok(!locked, "only at the start");
start(); ok(locked, "start"); Application.sceneChanged(root); lockScreen.attempt("2468"); settingsPage.afterIndex = 0; Application.thumbnail(); ok(locked, "at once"); Application.fullscreen(); ok(locked, "stays locked"); lockScreen.attempt("2468"); ok(!locked, "open"); Logic.removePin(); store();
// categories, planned net income, currency, export
pocketsPage.editCategories(); ok(categoriesSheet.isOpen && Application.focused === categoriesPage.picker, "categories"); categoriesPage.edit(""); ok(categorySheet.isOpen && categoryForm.own && categoryForm.shown, "new category");
categoryForm.save(); ok(categoryForm.message != "", "name missing"); categoryForm.nameText = "Haustier"; categoryForm.choose("Reisen"); categoryForm.save(); ok(!categorySheet.isOpen && Logic.catInfo("Haustier")[1] == "Reisen", "saved");
categoriesPage.picker.group = 0; categoriesPage.picker.tiles.choose("Kino"); ok(categorySheet.isOpen && !categoryForm.own && categoryForm.category == "Kino", "built-in"); categoryForm.shown = false; categoryForm.save(); ok(Logic.isHidden("Kino"), "hidden"); ok(categoriesPage.picker.category == "", "choice cleared");
openBooking(0, 0); ok(Logic.groupNames(0).indexOf("Kino") < 0, "not when booking"); bookSheet.close(); categoriesPage.edit("Kino"); ok(!categoryForm.shown, "is hidden"); categoryForm.shown = true; categoryForm.save(); categoriesPage.edit("Haustier"); categoryForm.finish(Logic.deleteCategory("Haustier")); ok(Application.focused === categoriesPage.picker, "focus on the categories"); ok(!Logic.catInfo("Haustier"), "deleted"); categoriesSheet.close();
var before = Logic.stateJson(); pocketsPage.editNet(); ok(netSheet.isOpen && netPage.plan == 0, "net"); netPage.netText = ""; netPage.save(); ok(netSheet.isOpen && netPage.message != "", "net missing"); netPage.netText = "2000"; netPage.plan = 1; netPage.save(); ok(!netSheet.isOpen && Logic.state.income == 2000 && Logic.state.shares.Fixkosten == 50, "template"); Logic.loadState(before); store();
pocketsPage.editNet(); netPage.netText = "2000"; netPage.currencyIndex = 3; netPage.save(); ok(Logic.CUR == "CHF" && Logic.eur(1) == "1,00 CHF", "currency"); netPage.start(); ok(netPage.currencyIndex == 3, "currency kept"); Logic.loadState(before); store(); ok(Logic.CUR == "€", "euro"); backupPage.exportCsv(); ok(/csv/.test(backupPage.message), backupPage.message);
// date panel: pulled in from the right edge, follows the finger, months up and down
var dp = startPage.dates.panel, D = TouchType.Down, M = TouchType.Move, U = TouchType.Up; activeTab = at(0);
area.followScreen(D, 1435, 700); area.followScreen(M, 1200, 700); ok(dp.isOpen && dp.pulled && dp.offset == 1200 - 744, "follows " + dp.offset); area.followScreen(M, 900, 710); area.followScreen(U, 900, 710); ok(dp.isOpen && dp.offset == 0 && indexOf(activeTab) == 0, "pulled open");
dp.follow(D, 1000, 700); dp.follow(M, 1000, 850); dp.follow(M, 1000, 990); dp.follow(U, 1000, 990); ok(dp.month == Logic.addMonths(Logic.thisMonth(), -1), "one month back"); dp.pick(y); ok(dp.isOpen, "a swipe picks nothing");
dp.follow(D, 1000, 700); dp.follow(M, 1000, 500); dp.follow(U, 1000, 500); dp.follow(D, 1000, 700); dp.follow(M, 1000, 500); dp.follow(U, 1000, 500); ok(dp.month == Logic.thisMonth(), "no future month");
dp.follow(D, 1000, 700); dp.follow(M, 1080, 700); ok(dp.offset == 80, "moves along"); dp.follow(U, 1080, 700); ok(dp.isOpen && dp.offset == 0, "springs back"); had = area.asked; dp.follow(D, 1000, 700); dp.follow(M, 1300, 700); dp.follow(U, 1300, 700); ok(!dp.isOpen && area.asked == had + 1, "pushed away");
area.followScreen(D, 1435, 700); area.followScreen(M, 1310, 700); area.followScreen(U, 1310, 700); ok(!dp.isOpen, "short pull"); area.followScreen(D, 1435, 700); area.followScreen(M, 1300, 700); area.followScreen(TouchType.Cancel, 0, 0); ok(dp.isOpen, "touch taken away"); dp.leave();
area.followScreen(D, 700, 700); area.followScreen(M, 400, 700); area.followScreen(U, 400, 700); ok(indexOf(activeTab) == 1 && !dp.isOpen, "still a tab swipe"); activeTab = at(0);
startPage.menu(); ok(sidebarState == SidebarState.VisibleFull, "menu"); var sb = startPage.content.at(2); sb.book(); ok(bookSheet.isOpen, "book from the bar"); bookSheet.close(); sb.cornerTapped(); ok(dp.isOpen, "date from the bar"); dp.leave(); ok(Math.abs(startPage.monthProgress - Logic.overview().progress) < 0.001 && startPage.monthProgress > 0, "month in the title line"); ok(sb.canBook && !bookingsPage.content.at(1).canBook, "plus only on the overview");
var cp = bookPage.categories; cp.start("Tanken"); swipe(cp, -300, 0); ok(cp.group == 1, "next group"); swipe(cp, -300, 0); swipe(cp, -300, 0); ok(cp.group == 0, "around without an end"); swipe(cp, 300, 0); ok(cp.group == 2 && Application.focused === cp, "last group");
// keyboard: shorter way, and a scrolling page may take the touch away
var ca = cp; cp.group = 0; had = ca.asked; ca.follow(D, 700, 100, 10); ca.follow(M, 570, 150, 10); ca.follow(U, 500, 150, 10); ok(cp.group == 1 && ca.asked == had + 1, "keyboard swipe");
ca.follow(D, 700, 100, 10); ca.follow(M, 625, 110, 10); ca.follow(TouchType.Cancel, 0, 0, 10); ok(cp.group == 2, "touch taken away in a swipe"); ca.follow(D, 700, 100, 10); ca.follow(M, 730, 200, 10); ca.follow(TouchType.Cancel, 0, 0, 10); ca.follow(D, 700, 100, 10); ca.follow(U, 702, 100, 10); ok(cp.group == 2, "scrolling and tapping change nothing");
var many = [], mg = cp.tiles; for (i = 0; i < 38; i++) many.push("K" + i); mg.fill(many, ""); ok(mg.count() == 10 && mg.at(0).at(0).units == 6, "many categories stay tappable"); mg.fill(many.slice(0, 18), ""); ok(mg.count() == 5 && mg.at(0).at(0).units > 7.8, "18 categories fit"); cp.start(""); var am = bookPage.content.content.at(0).at(0); had = cp.asked; am.input.submitted(); ok(cp.asked == had + 1, "keyboard goes to the categories after the amount");
ok(!device.leftHanded && settingsPage.handIndex == 1, "right"); settingsPage.handIndex = 0; ok(device.leftHanded, "left"); settingsPage.handIndex = 1; ok(!device.leftHanded, "right again");
ok(Application.cover === cover, "cover"); cover.refresh();
var g = pocketsPage.grid, all = Logic.pockets().list, n, list;
[1, 2, 3, 6, 7, 9, 12, 13, 16, 6].forEach(function (n) { list = []; for (i = 0; i < n; i++) { list.push(all[i % 6]); } g.fill(list); ok(g.shown == n && g.count() * g.columns >= n, "grid " + n); });
// charts: a tap on the point opens the way, a tap on a step shows its plan
var was = activeTab; activeTab = at(0); Logic.state.income = 1000; Logic.saveTrip(0, "Weg", "500", "50", Logic.shiftDay(y, 90), Logic.shiftDay(y, -90)); Logic.saveDebt(0, "Kredit", "600", "15", "30"); refresh(); visit();
function pictures(o, found) { var i; if (o && o.filled !== undefined) { found.push(o); } for (i = 0; o && o.count && i < o.count(); i++) { pictures(o.at(i), found); } if (o && o.content) { pictures(o.content, found); } return found; }
wealthPage.segment = 3; var pic = pictures(wealthPage.content, []).pop(); ok(pic.caption.indexOf("Tippe aufs Bild.") > 0, "caption"); pic.gestureHandlers[0].tapped(null); ok(waySheet.isOpen && wayPage.step == Logic.wayStep() && wayPage.heading.indexOf("Hier drückt der Schuh") == 0, "way " + wayPage.heading);
wayPage.show(2); ok(wayPage.step == 2 && wayPage.why.indexOf("Kredit") == 0, "plan of a step " + wayPage.why); wayPage.closed(); ok(!waySheet.isOpen, "way closed");
wealthPage.showMonth(Logic.addMonths(Logic.thisMonth(), -1)); ok(wealthPage.month == Logic.addMonths(Logic.thisMonth(), -1), "month of the columns"); wealthPage.showMonth(Logic.thisMonth());
goalsPage.editTrip(Logic.state.trips[Logic.state.trips.length - 1].id); ok(tripPage.since == Logic.shiftDay(y, -90), "saving since"); tripPage.setSince(Logic.shiftDay(y, 5)); ok(tripPage.since == y, "not in the future"); tripPage.cancelled(); activeTab = was;
// speed: a change only fills the page in view, the others when they are opened
activeTab = at(0); visit(); store(); ok(!startPage.stale && yearPage.stale && goalsPage.stale, "others wait"); activeTab = at(5); ok(!goalsPage.stale && yearPage.stale, "filled when opened"); activeTab = at(0); ok(Logic.calc() !== Logic.calc(), "nothing held");
// no space left: the change is taken back, a second try does not book twice
var before = Logic.state.bookings.length; storage.fill(true); openBooking(0, 0); bookPage.amountText = "3"; bookPage.pick("Kino"); bookPage.save(); ok(bookSheet.isOpen && Logic.state.bookings.length == before, "taken back");
storage.fill(false); bookPage.save(); ok(!bookSheet.isOpen && Logic.state.bookings.length == before + 1, "booked once"); Logic.deleteBooking(Logic.state.bookings[before].id); store();
ok(startPage.burnChart.filled, "line chart"); Logic.state.income = 0; Logic.state.incomes = []; store(); ok(!startPage.burnChart.filled && !startPage.burnChart.visible, "no chart without a plan");
// long press on a booking: the black panel with change and delete
Logic.state.income = 1000; Logic.saveBooking(0, "7", "Kino", "Popcorn", y); store(); activeTab = at(0); var hb = Logic.state.bookings[Logic.state.bookings.length - 1].id, bp = bookingPanel;
function dayRow(o, id) { var i, f; if (o.held && o.key === id) { return o; } for (i = 0; o.count && i < o.count(); i++) { if ((f = dayRow(o.at(i), id))) { return f; } } return o.content ? dayRow(o.content, id) : null; }
var hr = dayRow(startPage.content, hb); screen(area, D, 700); hr.gestureHandlers[1].longPressed(null); ok(bp.showing && bp.bookingId == hb && Application.focused !== area, "panel open");
screen(area, M, 300); screen(area, U, 300); ok(indexOf(activeTab) == 0, "the same finger does not swipe"); hr.tapped(); ok(!bookSheet.isOpen, "a long press is no tap");
bp.follow(M, 1300, 700); ok(bp.offset == 0, "a finger that was there before does not move the panel"); bp.follow(D, 900, 700); bp.follow(M, 1200, 700); bp.remove(); ok(bp.showing && Logic.findBooking(hb), "a swipe deletes nothing"); bp.follow(U, 1200, 700); ok(!bp.showing && Application.focused === area, "swiped away");
hr.tapped(); ok(bookSheet.isOpen, "a tap still edits"); bookPage.cancelled(); activeTab = at(3); var bl = areaOf(bookingsPage).at(1); bl.held(hb); ok(bp.showing, "from the list"); bp.change(); ok(!bp.showing && bookSheet.isOpen && bookPage.bookingId == hb, "change"); bookPage.cancelled(); ok(Application.focused === bl, "focus on the list");
Logic.closeMonth(Logic.thisMonth(), "", ""); bl.held(hb); bp.remove(); ok(bp.showing && /abgeschlossen/.test(bp.message) && Logic.findBooking(hb), "closed month " + bp.message); Application.thumbnail(); ok(!bp.showing, "hidden with the app"); Application.fullscreen(); Logic.reopenMonth(Logic.thisMonth());
storage.fill(true); bl.held(hb); ok(bp.message == "", "message gone"); bp.remove(); ok(Logic.findBooking(hb), "not saved, not deleted"); storage.fill(false); bl.held(hb); bp.remove(); ok(!bp.showing && !Logic.findBooking(hb) && Logic.stateJson() == savedText, "deleted and saved");
// backups: a page behind the settings, automatic ones on the SD card
function names(area) { return storage.list(area, "*.json"); }
for (i = 0; i < count(); i++) { ok(at(i).title != "Sicherung", "no backup in the menu"); }
var auto = Logic.autoName(), n0; function newDay() { storage.remove("sdcard", auto); storage.remove("shared", auto); backedUpDay = 0; }
storage.insertCard(true, false); newDay(); for (i = 1; i < 10; i++) { storage.save("sdcard", "kakeibo-nativ-auto-2026-02-0" + i + ".json", "x"); } ["kakeibo-nativ-2026-01-01.json", "kakeibo-nativ-auto-2026-01-01 (1).json", "kakeibo-auto-2026-01-01.json"].forEach(function (n) { storage.save("sdcard", n, "x"); });
storage.fill(true); store(); ok(names("sdcard").indexOf(auto) < 0 && backedUpDay == 0, "no backup of a change that was not saved"); storage.fill(false);
openBooking(0, 0); bookPage.amountText = "4"; bookPage.pick("Kino"); bookPage.save(); n0 = names("sdcard"); ok(!bookSheet.isOpen && storage.load("sdcard", auto) == savedText && names("shared").indexOf(auto) < 0, "backup on the card");
ok(n0.length == 8 + 3 && n0.indexOf("kakeibo-nativ-auto-2026-02-02.json") < 0 && n0.indexOf("kakeibo-nativ-auto-2026-02-03.json") >= 0, "the newest 8 and all others stay: " + n0.join());
storage.save("sdcard", auto, "first"); store(); backedUpDay = 0; store(); ok(storage.load("sdcard", auto) == "first", "once a day, also after a restart");
activeTab = at(count() - 1); settingsPage.openBackup(); ok(backupSheet.isOpen && backupPage.files.length == 4 && backupPage.files[0].area == "sdcard" && backupPage.files[0].name == auto, "newest from the card first");
storage.save("sdcard", auto, Logic.stateJson()); n0 = Logic.state.bookings.length; backupPage.message = ""; backupPage.load(0); Logic.state.bookings.pop(); backupPage.apply(); ok(Logic.state.bookings.length == n0 && backupPage.message == "Sicherung geladen.", "loaded from the card");
backupPage.saveByHand(); ok(names("shared").indexOf("kakeibo-nativ-" + Logic.fileDate() + ".json") >= 0, "by hand"); Application.focused = null; backupPage.closed(); ok(!backupSheet.isOpen && activeTab === at(count() - 1) && Application.focused === areaOf(settingsPage), "back to the settings");
storage.insertCard(false, false); newDay(); store(); ok(storage.load("shared", auto) == savedText && names("shared").length > 0, "no card: on the phone"); backupPage.start(); ok(backupPage.files[0].area == "shared", "only the phone");
storage.insertCard(true, true); newDay(); store(); ok(storage.load("shared", auto) == savedText && !storage.load("sdcard", auto), "full card: on the phone");
ok(names("shared").filter(function (n) { return /^kakeibo-nativ-auto-/.test(n); }).length == 8 && names("shared").indexOf("kakeibo-auto-2026-01-01.json") >= 0, "the file of the old app stays");
storage.insertCard(true, false); newDay(); store(); storage.save("sdcard", auto, "morning"); sundayPage.startRoutine(); routinePage.show(5); routinePage.finished(); ok(!routineSheet.isOpen && storage.load("sdcard", auto) == savedText && !finishing, "the routine saves again");
Logic.loadState(""); newDay(); store(); ok(names("sdcard").indexOf(auto) < 0, "no backup without data"); storage.insertCard(false, false);
return "OK";
