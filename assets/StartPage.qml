// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

Page {
    id: page
    property bool stale: true   // see refresh() in main.qml
    property int chosenDay: 0    // a past day, 0 = today; see asOf() in logic.js
    signal book(int day)
    signal edit(int bookingId)
    signal hold(int bookingId)
    signal openTask(int key)     // see hint() in logic.js
    signal swiped(int step)
    signal menu()
    property alias dates: stepper
    property alias swipes: area
    property alias burnChart: chart
    property alias vorsatzText: planRow.title
    property alias monthTitle: head.month
    property alias monthProgress: head.progress
    property alias dayHeading: dayTitle.title
    property alias freeHeading: freeTitle.text
    property alias freeText: freeLabel.text
    property alias past: pastBar
    property alias account: accountRow
    property alias weekTiles: week
    property alias tasks: hintList

    function focusContent() {
        area.takeFocus();
    }

    // the whole page shows the chosen day, 0 = today
    function refresh() {
        var o = Logic.overviewOf(chosenDay), i, item;
        head.month = o.month;
        head.week = o.week.week;
        head.progress = o.progress;
        pastBar.visible = o.past;
        pastBar.text = o.past ? o.pastText : "";
        planHint.visible = !o.hasPlan && !o.past;
        hintList.fill(o.hint);
        planRow.title = o.vorsatz ? Logic.T("Vorsatz: {0}", o.vorsatz) : Logic.T("Status");
        planRow.value = Logic.T(o.ampel);
        planRow.valueColor = o.ampel == "ROT" ? Logic.color("bad", device.dark) : (o.ampel == "GELB" ? Logic.color("warn", device.dark) : Logic.color("ok", device.dark));
        freeTitle.text = o.freeTitle;
        freeLabel.text = o.dayFree;
        freeLabel.textStyle.color = Color.create(o.dayBad ? Logic.color("bad", device.dark) : Logic.color("", device.dark));
        dayCount.text = o.dayCount;
        chart.show(o.lines, []);
        weekRow.title = o.weekTitle;
        weekRow.value = o.weekFree;
        restRow.value = o.monthRest;
        accountRow.value = o.account;
        accountRow.valueColor = Logic.color(o.accountBad ? "bad" : "", device.dark);
        accountRow.visible = !o.past || o.hasBalance;
        stepper.show(o.week.title, o.week.info, o.past, o.day);
        for (i = 0; i < 7; i++) {
            item = week.at(i);
            item.dayKey = o.week.days[i].key;
            item.name = o.week.days[i].name;
            item.day = o.week.days[i].day;
            item.amount = o.week.days[i].amount;
            item.today = o.week.days[i].today && !o.past;
            item.future = o.week.days[i].future;
            item.chosen = o.week.days[i].today && o.past;
        }
        dayTitle.title = o.dayTitle;
        dayList.fill(o.rows);
        nothing.visible = o.rows.length == 0;
    }

    function show(day) {
        chosenDay = day < Logic.todayKey() ? day : 0;
        refresh();
    }

    // The next look at the page is about today again, so nothing is booked on an old day by mistake.
    function forgetDay() {
        if (chosenDay) {
            chosenDay = 0;
            stale = true;
        }
    }

    actionBarVisibility: ChromeVisibility.Hidden    // see BottomBar.qml and HeadBar.qml

    Container {
        horizontalAlignment: HorizontalAlignment.Fill
        verticalAlignment: VerticalAlignment.Fill
        layout: DockLayout {}
        Container {
            horizontalAlignment: HorizontalAlignment.Fill
            verticalAlignment: VerticalAlignment.Fill
            topPadding: ui.du(11)       // height of the title
            bottomPadding: ui.du(12)    // height of the bar
            layout: DockLayout {}       // keeps the content as high as the free space
            SwipeArea {
                id: area
                onSwiped: page.swiped(step)
                edge: true
                onPulled: stepper.pull(x)
                onReleased: stepper.release(cancelled)
                scroller: scroll
                verticalAlignment: VerticalAlignment.Fill

                ScrollView {
                    id: scroll
                    scrollRole: ScrollRole.None     // keyboard swipes stay with the page
                    layoutProperties: StackLayoutProperties { spaceQuota: 1 }
                    Container {
                        horizontalAlignment: HorizontalAlignment.Fill
                        bottomPadding: ui.du(7)    // the round button covers the lower edge

                        Container {
                            horizontalAlignment: HorizontalAlignment.Fill
                            leftPadding: ui.du(3)
                            rightPadding: ui.du(3)
                            topPadding: ui.du(2)

                            PastBar {
                                id: pastBar
                                visible: false
                                onBack: page.show(0)
                            }
                            TextLabel {
                                id: planHint
                                textStyle.fontSize: FontSize.Medium
                                visible: false
                                multiline: true
                                text: Logic.text("Noch kein Plan: Lade deine Sicherung unter ☰ Einstellungen oder trage unter ☰ Pockets dein Netto ein.", device.lang)
                                textStyle.color: Color.create(Logic.color("warn", device.dark))
                            }
                            RowList {
                                id: hintList
                                onTapped: page.openTask(key)
                            }
                            ValueRow { id: planRow }    // resolution and traffic light, a row like the ones around it
                            Container {
                                horizontalAlignment: HorizontalAlignment.Fill
                                topMargin: ui.du(2)
                                layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
                                Container {
                                    layoutProperties: StackLayoutProperties { spaceQuota: 2 }
                                    TextLabel {
                                        id: freeTitle
                                        textStyle.fontSize: FontSize.Medium
                                        bottomMargin: 0
                                    }
                                    TextLabel {
                                        id: freeLabel
                                        topMargin: 0
                                        textStyle.fontSize: FontSize.PercentageValue
                                        textStyle.fontSizeValue: 230
                                        textStyle.fontWeight: FontWeight.W300
                                    }
                                    TextLabel {
                                        id: dayCount
                                        bottomMargin: ui.du(2)
                                        textStyle.fontSize: FontSize.Small
                                        textStyle.color: Color.create(Logic.color("muted", device.dark))
                                    }
                                }
                                LineChart {
                                    id: chart
                                    pixels: 800
                                    caption: Logic.text("Alltag: Rest und Plan (gestrichelt)", device.lang)
                                    layoutProperties: StackLayoutProperties { spaceQuota: 3 }
                                }
                            }
                            ValueRow { id: weekRow }
                            ValueRow { id: restRow; title: Logic.text("Alltag-Rest im Monat", device.lang) }
                            ValueRow { id: accountRow; title: Logic.text("Konto verfügbar", device.lang) }
                        }

                        Container {
                            horizontalAlignment: HorizontalAlignment.Fill
                            leftPadding: ui.du(3)
                            rightPadding: ui.du(3)
                            topPadding: ui.du(3)
                            bottomPadding: ui.du(1)
                            DateStepper {
                                id: stepper
                                onClosed: page.focusContent()
                                onMoved: page.show(Logic.weekStep(page.chosenDay, step))
                                onPicked: page.show(day)
                            }
                        }
                        Container {
                            id: week
                            horizontalAlignment: HorizontalAlignment.Fill
                            leftPadding: ui.du(3)
                            rightPadding: ui.du(3)
                            layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
                            DayTile { first: true; onTapped: page.book(key) }
                            DayTile { onTapped: page.book(key) }
                            DayTile { onTapped: page.book(key) }
                            DayTile { onTapped: page.book(key) }
                            DayTile { onTapped: page.book(key) }
                            DayTile { onTapped: page.book(key) }
                            DayTile { onTapped: page.book(key) }
                        }

                        SectionTitle { id: dayTitle; leftPadding: ui.du(3); rightPadding: ui.du(3) }
                        Container {
                            horizontalAlignment: HorizontalAlignment.Fill
                            leftPadding: ui.du(3)
                            rightPadding: ui.du(3)
                            TextLabel {
                                id: nothing
                                textStyle.fontSize: FontSize.Medium
                                text: Logic.text("Noch nichts gebucht.", device.lang)
                                textStyle.color: Color.create(Logic.color("muted", device.dark))
                            }
                            RowList {
                                id: dayList
                                onTapped: page.edit(key)
                                onHeld: {
                                    area.stop();
                                    page.hold(key);
                                }
                            }
                        }
                    }
                }
            }
        }
        HeadBar { id: head }
        BottomBar {
            canBook: true
            onMenu: page.menu()
            onBook: page.book(page.chosenDay)
            onCornerTapped: stepper.choose()
        }
    }
}
