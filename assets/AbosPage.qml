// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// All subscriptions, the next debit first.
Page {
    id: page
    property bool stale: true   // see refresh() in main.qml
    signal swiped(int step)
    property alias swipes: area
    signal edit(int aboId)    // 0 = new

    function focusContent() {
        area.takeFocus();
    }

    function refresh() {
        var a = Logic.abos();
        facts.fill(a.facts);
        rows.fill(a.rows);
        days.space = a.space;
        days.show(a.lines, a.scale, true);
        shareText.visible = a.rows.length > 1;
        empty.visible = a.rows.length == 0;
    }

    titleBar: TitleBar { title: Logic.text("Abos", device.lang) }

    actions: [
        ActionItem {
            title: Logic.text("Neues Abo", device.lang)
            imageSource: "asset:///images/ic_add.png"
            ActionBar.placement: ActionBarPlacement.OnBar
            onTriggered: page.edit(0)
        }
    ]

    SwipeArea {
        id: area
        onSwiped: page.swiped(step)
        scroller: scroll
        verticalAlignment: VerticalAlignment.Fill

        ScrollView {
            id: scroll
            scrollRole: ScrollRole.None     // keyboard swipes stay with the page
            layoutProperties: StackLayoutProperties { spaceQuota: 1 }
            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                leftPadding: ui.du(3)
                rightPadding: ui.du(3)
                bottomPadding: ui.du(3)

                RowList { id: facts }
                LineChart {   // separates the sums from the list
                    id: days
                    topMargin: ui.du(3)
                    caption: Logic.text("Dieser Monat: ● abgebucht, ○ kommt noch, Strich = heute", device.lang)
                }
                SectionTitle { title: Logic.text("Nach Fälligkeit", device.lang) }
                TextLabel {
                    id: shareText
                    text: Logic.text("Balken = Kosten im Jahr", device.lang)
                    textStyle.fontSize: FontSize.Small
                    textStyle.color: Color.create(Logic.color("muted", device.dark))
                }
                TextLabel {
                    id: empty
                    multiline: true
                    text: Logic.text("Noch keine Abos. Mit „Neues Abo“ legst du das erste an.", device.lang)
                    textStyle.fontSize: FontSize.Medium
                    textStyle.color: Color.create(Logic.color("muted", device.dark))
                }
                RowList {
                    id: rows
                    onTapped: page.edit(key)
                }
            }
        }
    }
}
