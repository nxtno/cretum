import bb.cascades 1.3
import "logic.js" as Logic

Page {
    id: page
    signal book(int day)
    signal edit(int bookingId)

    function refresh() {
        var o = Logic.overview(), i, item;
        monthLabel.text = o.month;
        ampelLabel.text = o.ampel;
        ampelLabel.textStyle.color = Color.create(o.ampel == "ROT" ? "#C33B32" : (o.ampel == "GELB" ? "#B07A00" : "#5E9A12"));
        freeLabel.text = o.dayFree;
        freeLabel.textStyle.color = Color.create(o.dayBad ? "#C33B32" : "#262626");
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
        todayList.removeAll();
        for (i = 0; i < o.today.length; i++) {
            item = rowDefinition.createObject();
            item.bookingId = o.today[i].id;
            item.title = o.today[i].title;
            item.detail = o.today[i].detail;
            item.value = o.today[i].amount;
            todayList.add(item);
        }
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
                    visible: false
                    multiline: true
                    text: "Noch keine Daten: Lade deine Sicherung unter ☰ Sicherung."
                    textStyle.color: Color.create("#B07A00")
                }
                Container {
                    horizontalAlignment: HorizontalAlignment.Fill
                    layout: StackLayout { orientation: LayoutOrientation.LeftToRight }
                    Label {
                        id: monthLabel
                        textStyle.color: Color.create("#6B6B6B")
                        layoutProperties: StackLayoutProperties { spaceQuota: 1 }
                    }
                    Label {
                        id: ampelLabel
                        textStyle.fontWeight: FontWeight.Bold
                    }
                }
                Label {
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
                    textStyle.base: SystemDefaults.TextStyles.SmallText
                    textStyle.color: Color.create("#6B6B6B")
                }
                ValueRow { id: weekRow; title: "Diese Woche noch" }
                ValueRow { id: restRow; title: "Alltag-Rest im Monat" }
                ValueRow { id: accountRow; title: "Konto verfügbar" }
            }

            Header { title: "Diese Woche" }
            Container {
                id: week
                horizontalAlignment: HorizontalAlignment.Fill
                leftPadding: ui.du(1)
                rightPadding: ui.du(1)
                topPadding: ui.du(1)
                bottomPadding: ui.du(1)
                layout: StackLayout { orientation: LayoutOrientation.LeftToRight }
                DayTile { onTapped: page.book(key) }
                DayTile { onTapped: page.book(key) }
                DayTile { onTapped: page.book(key) }
                DayTile { onTapped: page.book(key) }
                DayTile { onTapped: page.book(key) }
                DayTile { onTapped: page.book(key) }
                DayTile { onTapped: page.book(key) }
            }

            Header { title: "Heute" }
            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                leftPadding: ui.du(3)
                rightPadding: ui.du(3)
                Label {
                    id: nothingToday
                    text: "Heute noch nichts gebucht."
                    textStyle.color: Color.create("#6B6B6B")
                }
                Container {
                    id: todayList
                    horizontalAlignment: HorizontalAlignment.Fill
                }
            }
        }
    }

    attachedObjects: [
        ComponentDefinition {
            id: rowDefinition
            ValueRow {
                onTapped: page.edit(bookingId)
            }
        }
    ]
}
