function ok(c, m) { if (!c) throw new Error("check: " + m); }
var y = Logic.todayKey();
Logic.state.income = 1000; store();
openBooking(0, 0); ok(bookSheet.isOpen, "book open");
bookPage.save(); ok(bookPage.message.indexOf("Betrag") == 0, "msg " + bookPage.message);
bookPage.amountText = "12,50"; bookPage.pick("Tanken"); bookPage.categories.start("Tanken"); ok(bookPage.categories.group == 0, "group"); bookPage.categories.group = 1; bookPage.categories.picked("Bahn"); ok(bookPage.category == "Bahn", "picked");
bookPage.categories.start("Bahn"); ok(bookPage.categories.group == 1, "group of category"); bookPage.pick("Tanken"); bookPage.moveDay(-1); bookPage.moveDay(1); bookPage.save();
ok(!bookSheet.isOpen && Logic.state.bookings.length == 1, "saved");
startPage.edit(Logic.state.bookings[0].id); ok(bookPage.amountText == "12,50", "edit"); bookPage.cancelled(); ok(!bookSheet.isOpen, "cancel");
pocketsPage.openPocket("Alltag"); ok(pocketsPage.pushed, "pocket"); pocketsPage.openPocket("Investieren");
startPage.openSunday(); ok(activeTab === sundayTab, "tab");
sundayPage.startRoutine(); ok(routineSheet.isOpen && routinePage.step == 1, "routine");
var d = Logic.stepReceipts().rows[0].key; routinePage.openDay(d); ok(routinePage.dialog.shown > 0, "day dialog"); routinePage.dialog.finished(SystemUiResult.CustomButtonSelection); ok(Logic.state.noSpend[d], "marked"); routinePage.openDay(d); routinePage.dialog.finished(SystemUiResult.CustomButtonSelection); ok(!Logic.state.noSpend[d], "unmarked");
routinePage.bookDay(d); ok(bookPage.day == d, "day"); bookPage.amountText = "5"; bookPage.pick("Kino"); bookPage.save(); ok(routineSheet.isOpen, "still open");
routinePage.next(); ok(routinePage.step == 2, "2"); routinePage.editIncome(0); incomePage.amountText = "2000";
incomePage.finish(Logic.saveIncome(0, "2000", incomePage.kind, "", incomePage.day)); ok(!incomeSheet.isOpen, "income");
routinePage.editIncome(Logic.state.incomes[0].id); ok(incomePage.incomeId > 0, "income edit"); incomePage.cancelled();
routinePage.next(); routinePage.balanceText = "x"; routinePage.next(); ok(routinePage.step == 3, "bad balance stays"); routinePage.balanceText = "500"; routinePage.next(); ok(routinePage.step == 4 && Logic.state.balance.amt == 500, "4");
routinePage.next(); ok(routinePage.goalText == "320", "goal " + routinePage.goalText);
routinePage.goalText = "300"; routinePage.show(4); routinePage.next(); ok(routinePage.goalText == "300", "goal kept");
routinePage.vorsatzText = "Test"; routinePage.next(); ok(!routineSheet.isOpen, "done"); ok(Logic.sunday().done, "done2"); ok(startPage.vorsatzText == "Vorsatz: Test", "resolution in the header");
sundayPage.openMonth(Logic.thisMonth()); ok(monthSheet.isOpen && !monthPage.closed, "month");
Logic.closeMonth(monthPage.month, monthPage.goalText, "gut"); monthPage.changed(); ok(!monthSheet.isOpen, "closed");
sundayPage.openMonth(Logic.thisMonth()); ok(monthPage.closed, "is closed"); monthPage.cancelled();
storage.save("", "/b.json", Logic.stateJson()); backupPage.ask("/b.json"); backupPage.apply(); ok(backupPage.message == "Sicherung geladen.", backupPage.message);
startPage.moveWeek(1); startPage.moveWeek(1); ok(startPage.weeksBack == 2, "week"); startPage.moveWeek(-1); startPage.moveWeek(-1); startPage.moveWeek(-1); ok(startPage.weeksBack == 0, "this week");
bookingsPage.moveMonth(-1); bookingsPage.moveMonth(1);
// dates: every page uses the same control
startPage.dates.choose(); startPage.dates.dates.finish(Logic.kdate(Logic.shiftDay(y, -7))); ok(startPage.weeksBack == 1 && startPage.chosenDay == Logic.shiftDay(y, -7), "go to week"); ok(startPage.dayHeading == Logic.dayLabel(Logic.shiftDay(y, -7)), "bookings of that day"); startPage.moveWeek(-1); ok(startPage.dayHeading == "Heute", "today again"); ok(startPage.chosenDay == 0, "mark gone"); startPage.dates.dates.finish(Logic.kdate(Logic.shiftDay(y, -7))); startPage.dates.dates.finish(new Date(2099, 0, 1)); ok(startPage.weeksBack == 0, "no future");
bookingsPage.dates.dates.finish(new Date(2026, 1, 3)); ok(bookingsPage.month == 202602, "go to month"); bookingsPage.dates.dates.finish(new Date()); ok(bookingsPage.month == Logic.thisMonth() && bookingsPage.shownRow == 0, "go to day in list");
openBooking(0, 0); bookPage.dates.choose(); bookPage.dates.dates.finish(Logic.kdate(Logic.shiftDay(y, -3))); ok(bookPage.day == Logic.shiftDay(y, -3), "go to day"); bookPage.cancelled();
// the page below takes the focus again after every sheet, otherwise keyboard swipes stop working
var fa = startPage.content.content, had = fa.asked; activeTab = at(0);
Application.sceneChanged(root); ok(fa.asked == had + 1, "focus at start"); openBooking(0, 0); bookSheet.close(); ok(fa.asked == had + 2, "focus after booking");
startPage.dates.choose(); startPage.dates.dates.cancelled(); ok(fa.asked == had + 3, "focus after date"); startPage.dates.choose(); startPage.dates.dates.finish(new Date()); ok(fa.asked == had + 4, "focus after picking");
var pa = pocketsPage.content.content.content, hp = pa.asked; pocketsPage.focusContent(); ok(pa.asked == hp, "no focus behind a Pocket");
// swipes: one step for each finger movement, none while scrolling
activeTab = at(0); focusContent(); var area = startPage.content.content;
function swipe(a, dx, dy) { a.follow(TouchType.Down, 700, 700); a.follow(TouchType.Move, 700 + dx / 2, 700 + dy / 2); a.follow(TouchType.Move, 700 + dx, 700 + dy); a.follow(TouchType.Up, 700 + 2 * dx, 700 + dy); }
swipe(area, 300, 0); ok(indexOf(activeTab) == 0, "first page"); swipe(area, -300, 40); ok(indexOf(activeTab) == 1, "next page"); swipe(area, 300, 0); ok(indexOf(activeTab) == 0, "back");
swipe(area, -300, 400); swipe(area, -60, 0); ok(indexOf(activeTab) == 0, "scrolling is no swipe");
for (var t = 0; t < 9; t++) { at(indexOf(activeTab)).content.swiped(1); focusContent(); } ok(indexOf(activeTab) == count() - 1, "last page"); activeTab = at(0);
var cp = bookPage.categories; cp.start("Tanken"); swipe(cp.content.content, -300, 0); ok(cp.group == 1, "next group"); swipe(cp.content.content, -300, 0); swipe(cp.content.content, -300, 0); ok(cp.group == 2, "last group");
ok(!device.leftHanded && settingsPage.handIndex == 1, "right"); settingsPage.handIndex = 0; ok(device.leftHanded, "left"); settingsPage.handIndex = 1; ok(!device.leftHanded, "right again");
ok(Application.cover === cover, "cover"); cover.refresh();
var g = pocketsPage.grid, all = Logic.pockets().list, n, list, i;
[1, 2, 3, 6, 7, 9, 12, 13, 16, 6].forEach(function (n) { list = []; for (i = 0; i < n; i++) { list.push(all[i % 6]); } g.fill(list); ok(g.shown == n && g.count() * g.columns >= n, "grid " + n); });
return "OK";
