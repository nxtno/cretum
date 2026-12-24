import bb.cascades 1.3
import "logic.js" as Logic

Page {
    id: page
    property int weeksBack: 0
    property int chosenDay: 0
    signal book(int day)
    signal edit(int bookingId)
    signal openSunday()
    signal swiped(int step)
    signal menu()
    property alias dates: stepper
    property alias swipes: area
    property alias vorsatzText: vorsatz.text
    property alias dayHeading: dayTitle.title

    function focusContent() {
        area.takeFocus();
    }

    function refresh() {
        var o = Logic.overview();
        monthLabel.text = o.month;
        ampelLabel.text = o.ampel;
        ampelLabel.textStyle.color = Color.create(o.ampel == "ROT" ? Logic.COLORS.bad : (o.ampel == "GELB" ? Logic.COLORS.warn : Logic.COLORS.ok));
        freeLabel.text = o.dayFree;
        freeLabel.textStyle.color = Color.create(o.dayBad ? Logic.COLORS.bad : Logic.COLORS[""]);
        weekRow.value = o.weekFree;
        restRow.value = o.monthRest;
        accountRow.value = o.account;
        progress.value = o.progress;
        dayCount.text = o.dayCount;
        planHint.visible = !o.hasPlan;
        vorsatz.text = o.vorsatz ? "Vorsatz: " + o.vorsatz : "";
        showWeek();
        hintList.fill(o.hint);
    }

    function showWeek() {
        var w = Logic.weekView(weeksBack), i, item;
        stepper.show(w.title, w.info, weeksBack > 0, Math.min(chosenDay || w.days[6].key, Logic.todayKey()));
        weekNumber.text = w.week;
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
        dayTitle.title = day == Logic.todayKey() ? "Heute" : Logic.dayLabel(day);
        dayList.fill(rows);
        nothing.visible = rows.length == 0;
    }

    function moveWeek(n) {
        weeksBack = Math.max(0, weeksBack + n);
        chosenDay = 0;
        showWeek();
    }

    // like the calendar: page on the left, resolution in the middle, week number in the corner
    titleBar: TitleBar {
        kind: TitleBarKind.FreeForm
        kindProperties: FreeFormTitleBarKindProperties {
            Container {
                leftPadding: ui.du(2)
                rightPadding: ui.du(2)
                horizontalAlignment: HorizontalAlignment.Fill
                verticalAlignment: VerticalAlignment.Fill
                layout: DockLayout {}
                Label {
                    text: "Übersicht"
                    verticalAlignment: VerticalAlignment.Center
                    textStyle.fontSize: FontSize.XLarge
                }
                Container {   // same space on both sides, so the text is in the middle of the screen
                    horizontalAlignment: HorizontalAlignment.Fill
                    verticalAlignment: VerticalAlignment.Center
                    leftPadding: ui.du(20)
                    rightPadding: ui.du(20)
                    Label {
                        id: vorsatz
                        visible: text != ""
                        horizontalAlignment: HorizontalAlignment.Center
                        textStyle.fontSize: FontSize.Small
                        textStyle.color: Color.create(Logic.COLORS.muted)
                    }
                }
                Label {
                    id: weekNumber
                    horizontalAlignment: HorizontalAlignment.Right
                    verticalAlignment: VerticalAlignment.Center
                    textStyle.fontSize: FontSize.Small
                    textStyle.color: Color.create(Logic.COLORS.muted)
                }
            }
        }
    }

    actionBarVisibility: ChromeVisibility.Hidden    // see BottomBar.qml

    Container {
        horizontalAlignment: HorizontalAlignment.Fill
        verticalAlignment: VerticalAlignment.Fill
        layout: DockLayout {}
        Container {
            horizontalAlignment: HorizontalAlignment.Fill
            verticalAlignment: VerticalAlignment.Fill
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

                        Label {
                            id: planHint
                            textStyle.fontSize: FontSize.Medium
                            visible: false
                            multiline: true
                            text: "Noch keine Daten: Lade deine Sicherung unter ☰ Sicherung."
                            textStyle.color: Color.create(Logic.COLORS.warn)
                        }
                        RowList {
                            id: hintList
                            onTapped: page.openSunday()
                        }
                        Container {
                            horizontalAlignment: HorizontalAlignment.Fill
                            topMargin: ui.du(2)
                            layout: StackLayout { orientation: LayoutOrientation.LeftToRight }
                            Label {
                                id: monthLabel
                                textStyle.fontSize: FontSize.Medium
                                textStyle.color: Color.create(Logic.COLORS.muted)
                                layoutProperties: StackLayoutProperties { spaceQuota: 1 }
                            }
                            Label {
                                id: ampelLabel
                                textStyle.fontSize: FontSize.Medium
                                textStyle.fontWeight: FontWeight.W500
                            }
                        }
                        Label {
                            textStyle.fontSize: FontSize.Medium
                            topMargin: ui.du(3)
                            text: "Heute frei"
                            bottomMargin: 0
                        }
                        Label {
                            id: freeLabel
                            topMargin: 0
                            textStyle.fontSize: FontSize.PercentageValue
                            textStyle.fontSizeValue: 230
                            textStyle.fontWeight: FontWeight.W300
                        }
                        ProgressIndicator {
                            id: progress
                            fromValue: 0
                            toValue: 1
                            horizontalAlignment: HorizontalAlignment.Fill
                        }
                        Label {
                            id: dayCount
                            textStyle.fontSize: FontSize.Small
                            textStyle.color: Color.create(Logic.COLORS.muted)
                        }
                        ValueRow { id: weekRow; title: "Diese Woche noch" }
                        ValueRow { id: restRow; title: "Alltag-Rest im Monat" }
                        ValueRow { id: accountRow; title: "Konto verfügbar" }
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
                        layout: StackLayout { orientation: LayoutOrientation.LeftToRight }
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
                        Label {
                            id: nothing
                            textStyle.fontSize: FontSize.Medium
                            text: "Noch nichts gebucht."
                            textStyle.color: Color.create(Logic.COLORS.muted)
                        }
                        RowList {
                            id: dayList
                            onTapped: page.edit(key)
                        }
                    }
                }
            }
        }
        BottomBar {
            canBook: true
            onMenu: page.menu()
            onBook: page.book(0)
            onDate: stepper.choose()
        }
    }
}
