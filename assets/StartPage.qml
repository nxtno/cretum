import bb.cascades 1.3
import "logic.js" as Logic

Page {
    id: page
    signal book(int day)
    signal edit(int bookingId)
    signal openSunday()

    function refresh() {
        var o = Logic.overview(), i, item;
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
        for (i = 0; i < 7; i++) {
            item = week.at(i);
            item.dayKey = o.days[i].key;
            item.name = o.days[i].name;
            item.day = o.days[i].day;
            item.amount = o.days[i].amount;
            item.today = o.days[i].today;
            item.future = o.days[i].future;
        }
        hintList.fill(o.hint);
        todayList.fill(o.today);
        nothingToday.visible = o.today.length == 0;
    }

    titleBar: TitleBar { title: "Übersicht" }

    actions: [
        ActionItem {
            title: "Buchen"
            imageSource: "asset:///images/ic_add.png"
            ActionBar.placement: ActionBarPlacement.Signature
            onTriggered: page.book(0)
            shortcuts: Shortcut { key: "b" }
        }
    ]

    ScrollView {
        Container {
            horizontalAlignment: HorizontalAlignment.Fill
            bottomPadding: ui.du(3)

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

            SectionTitle { title: "Diese Woche"; leftPadding: ui.du(3); rightPadding: ui.du(3) }
            Container {
                id: week
                horizontalAlignment: HorizontalAlignment.Fill
                leftPadding: ui.du(3)
                rightPadding: ui.du(3)
                layout: StackLayout { orientation: LayoutOrientation.LeftToRight }
                DayTile { onTapped: page.book(key) }
                DayTile { onTapped: page.book(key) }
                DayTile { onTapped: page.book(key) }
                DayTile { onTapped: page.book(key) }
                DayTile { onTapped: page.book(key) }
                DayTile { onTapped: page.book(key) }
                DayTile { onTapped: page.book(key) }
            }

            SectionTitle { title: "Heute"; leftPadding: ui.du(3); rightPadding: ui.du(3) }
            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                leftPadding: ui.du(3)
                rightPadding: ui.du(3)
                Label {
                    id: nothingToday
                    textStyle.fontSize: FontSize.Medium
                    text: "Heute noch nichts gebucht."
                    textStyle.color: Color.create(Logic.COLORS.muted)
                }
                RowList {
                    id: todayList
                    onTapped: page.edit(key)
                }
            }
        }
    }
}
