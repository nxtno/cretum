import bb.cascades 1.3
import "logic.js" as Logic

Page {
    id: page
    property bool stale: true   // see refresh() in main.qml
    property int weeksBack: 0
    property int chosenDay: 0
    signal book(int day)
    signal edit(int bookingId)
    signal hold(int bookingId)
    signal openTask(int key)     // see hint() in logic.js
    signal swiped(int step)
    signal menu()
    property alias dates: stepper
    property alias swipes: area
    property alias burnChart: chart
    property alias vorsatzText: head.vorsatz
    property alias monthProgress: head.progress
    property alias dayHeading: dayTitle.title

    function focusContent() {
        area.takeFocus();
    }

    function refresh() {
        var o = Logic.overview();
        monthLabel.text = o.month;
        ampelLabel.text = Logic.T(o.ampel);
        ampelLabel.textStyle.color = Color.create(o.ampel == "ROT" ? Logic.color("bad", device.dark) : (o.ampel == "GELB" ? Logic.color("warn", device.dark) : Logic.color("ok", device.dark)));
        freeLabel.text = o.dayFree;
        freeLabel.textStyle.color = Color.create(o.dayBad ? Logic.color("bad", device.dark) : Logic.color("", device.dark));
        weekRow.value = o.weekFree;
        restRow.value = o.monthRest;
        accountRow.value = o.account;
        head.progress = o.progress;
        dayCount.text = o.dayCount;
        chart.show(Logic.burnLines(), []);
        planHint.visible = !o.hasPlan;
        head.vorsatz = o.vorsatz;
        showWeek();
        hintList.fill(o.hint);
    }

    function showWeek() {
        var w = Logic.weekView(weeksBack), i, item;
        stepper.show(w.title, w.info, weeksBack > 0, Math.min(chosenDay || w.days[6].key, Logic.todayKey()));
        head.week = w.week;
        for (i = 0; i < 7; i++) {
            item = week.at(i);
            item.dayKey = w.days[i].key;
            item.name = w.days[i].name;
            item.day = w.days[i].day;
            item.amount = w.days[i].amount;
            item.today = w.days[i].today;
            item.future = w.days[i].future;
            item.chosen = w.days[i].key == chosenDay;
        }
        showDay();
    }

    // bookings below the week: the chosen day, otherwise today
    function showDay() {
        var day = chosenDay || Logic.todayKey(), rows = Logic.dayRows(day);
        dayTitle.title = day == Logic.todayKey() ? Logic.text("Heute", device.lang) : Logic.dayLabel(day);
        dayList.fill(rows);
        nothing.visible = rows.length == 0;
    }

    function moveWeek(n) {
        weeksBack = Math.max(0, weeksBack + n);
        chosenDay = 0;
        showWeek();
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
            ScrollView {
                scrollRole: ScrollRole.Main
                horizontalAlignment: HorizontalAlignment.Fill
                verticalAlignment: VerticalAlignment.Fill
                SwipeArea {
                    id: area
                    onSwiped: page.swiped(step)
                    edge: true
                    onPulled: stepper.pull(x)
                    onReleased: stepper.release(cancelled)
                    bottomPadding: ui.du(7)    // the round button covers the lower edge

                    Container {
                        horizontalAlignment: HorizontalAlignment.Fill
                        leftPadding: ui.du(3)
                        rightPadding: ui.du(3)
                        topPadding: ui.du(2)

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
                        Container {
                            horizontalAlignment: HorizontalAlignment.Fill
                            topMargin: ui.du(2)
                            layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
                            TextLabel {
                                id: monthLabel
                                textStyle.fontSize: FontSize.Medium
                                textStyle.color: Color.create(Logic.color("muted", device.dark))
                                layoutProperties: StackLayoutProperties { spaceQuota: 1 }
                            }
                            TextLabel {
                                id: ampelLabel
                                textStyle.fontSize: FontSize.Medium
                                textStyle.fontWeight: FontWeight.W500
                            }
                        }
                        Container {
                            horizontalAlignment: HorizontalAlignment.Fill
                            topMargin: ui.du(3)
                            layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
                            Container {
                                layoutProperties: StackLayoutProperties { spaceQuota: 2 }
                                TextLabel {
                                    textStyle.fontSize: FontSize.Medium
                                    text: Logic.text("Heute frei", device.lang)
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
                        ValueRow { id: weekRow; title: Logic.text("Diese Woche noch", device.lang) }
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
                            onMoved: page.moveWeek(-step)
                            onPicked: {
                                page.weeksBack = Logic.weeksBackTo(day);
                                page.chosenDay = day;
                                page.showWeek();
                            }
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
        HeadBar { id: head }
        BottomBar {
            canBook: true
            onMenu: page.menu()
            onBook: page.book(0)
            onCornerTapped: stepper.choose()
        }
    }
}
