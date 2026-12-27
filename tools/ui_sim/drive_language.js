// Cretum for BlackBerry 10, made by nxtno. MIT license.
// One language on all pages: python3 tools/ui_sim/sim.py <SDK plugins> fr
// Chooses it in the language panel, fills every page and looks for German text that was left over.
// A page is only filled while it is open, so this opens all of them and goes back.
function visit() { var was = activeTab; for (var n = 0; n < count(); n++) { activeTab = at(n); } activeTab = was; }
function ok(c, m) { if (!c) throw new Error("check: " + m); }
var lang = "LANG_TO_TEST", y = Logic.todayKey(), left = {}, seen = 0, own = ["Cretum", "Kakeibo", "<", ">"];
var panel = settingsPage.languagePanel;
panel.show(); ok(panel.offset > 0 || panel.isOpen, "panel open"); panel.pick(lang); panel.close();
ok(device.lang == lang && device.rtl == (lang == "ar") && Logic.LANG == lang, "language chosen");

function check(s, where) {
    if (typeof s != "string" || s == "" || own.indexOf(s) >= 0) { return; }
    seen++;
    if (Logic.TEXTS.hasOwnProperty(s) && Logic.text(s, lang) != s) {
        // the word may belong to this language too, for example "Rest"
        for (var k in Logic.TEXTS) { if (Logic.text(k, lang) == s) { return; } }
        left[where + ": " + s] = 1;
    }
    ok(!/\{\d\}|undefined|NaN/.test(s), where + " shows " + s);
}
function look(o, where) {
    var i, sub = ["content", "titleBar", "dataModel"];
    if (!o || o.visible === false) { return; }
    check(o.text, where); check(o.title, where); check(o.hintText, where);
    if (o.options && o.options.length) { for (i = 0; i < o.options.length; i++) { look(o.options[i], where); } }
    if (o.actions && o.actions.length) { for (i = 0; i < o.actions.length; i++) { look(o.actions[i], where); } }
    for (i = 0; i < sub.length; i++) { if (o[sub[i]] && typeof o[sub[i]] == "object") { look(o[sub[i]], where); } }
    if (typeof o.count == "function") { for (i = 0; i < o.count(); i++) { look(o.at(i), where); } }
}
function segments(page, n, name) { for (var i = 0; i < n; i++) { page.segment = i; page.refresh(); look(page, name + i); } }

Logic.state.income = 1000; Logic.state.balance = { d: y, amt: 500 }; store();
openBooking(0, 0); look(bookPage, "book"); bookPage.save(); look(bookPage, "book error");
bookPage.amountText = "12,50"; bookPage.pick("Tanken"); bookPage.save();
openBooking(0, 0); bookPage.amountText = "30"; bookPage.pick("Kino"); bookPage.save(); ok(Logic.state.bookings.length == 2, "booked");
Logic.saveWish(0, "Alpha", "129", Logic.shiftDay(y, -9), 0); Logic.saveWish(0, "Beta", "80", Logic.shiftDay(y, -2), 0);
Logic.saveTrip(0, "Gamma", "1200", "400", 20290901); Logic.saveDebt(0, "Delta", "900", "4,5", "60"); Logic.saveDebt(0, "Epsilon", "120", "", "40");
Logic.saveDeposit(0, "70", "ETF Welt", y, ""); refresh(); visit();
look(startPage, "start"); look(pocketsPage, "pockets"); look(sundayPage, "sunday"); look(bookingsPage, "bookings"); look(waitPage, "wait");
segments(goalsPage, 3, "goals"); segments(wealthPage, 4, "wealth"); segments(yearPage, 4, "year"); look(abosPage, "abos"); backupPage.start(); look(backupPage, "backup"); bookingPanel.show(Logic.state.bookings[0].id); look(bookingPanel, "booking panel"); bookingPanel.leave(); pocketsPage.editCategories(); for (var g = 0; g < 3; g++) { categoriesPage.picker.group = g; look(categoriesPage, "categories"); } categoriesSheet.close(); categoryForm.start(""); look(categoryForm, "category"); netPage.start(); netPage.plan = 1; look(netPage, "net"); look(settingsPage, "settings"); reminderPage.start(true, 1080); look(reminderPage, "reminder"); for (var tp = 0; tp < 5; tp++) { tourPage.show(tp); look(tourPage, "tour" + tp); }
pocketsPage.openPocket("Alltag"); look(pocketsPage.pushed, "pocket");
wishPage.start(Logic.state.wishes[0].id); look(wishPage, "wish"); waitRules.start(); look(waitRules, "rules");
tripPage.start(Logic.state.trips[0].id); look(tripPage, "trip"); debtPage.start(Logic.state.debts[0].id); look(debtPage, "debt"); fundPage.start(); look(fundPage, "fund");
Logic.state.assets[2].hist = { 202611: 60 }; Logic.saveAsset(2, "ETF Welt", "84"); assetPage.start(2); look(assetPage, "asset"); for (var ws = 0; ws < 7; ws++) { wayPage.show(ws); look(wayPage, "way" + ws); } depositPage.start(0); look(depositPage, "deposit"); planPage.start(); look(planPage, "plan");
for (var st = 1; st < 7; st++) { setupPage.show(st); setupPage.message = Logic.saveCosts(["9999", "", "", ""]); look(setupPage, "setup" + st); } setupPage.trial = true; setupPage.show(1); look(setupPage, "setup again"); setupPage.trial = false; tourPage.start(); look(tourPage, "tour");
sundayPage.startRoutine(); for (var i = 0; i < 6; i++) { look(routinePage, "step" + (i + 1)); if (routinePage.step < 6) { routinePage.next(); } }
cover.refresh(); look(cover, "cover");
left = Object.keys(left);
ok(left.length == 0, "German left in " + lang + ": " + left.join(" | "));
ok(seen > 300, "only " + seen + " texts seen");
return "OK " + lang + ", " + seen + " texts on the pages";
