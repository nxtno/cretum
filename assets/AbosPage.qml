import bb.cascades 1.3
import "logic.js" as Logic

// All subscriptions, the next debit first.
Page {
    id: page
    property bool stale: true   // see refresh() in main.qml
    signal swiped(int step)
    signal edit(int aboId)    // 0 = new

    function focusContent() {
        area.takeFocus();
    }

    function refresh() {
        var a = Logic.abos();
        facts.fill(a.facts);
        rows.fill(a.rows);
        days.show(a.lines, a.scale, false);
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

    ScrollView {
        SwipeArea {
            id: area
            onSwiped: page.swiped(step)
            leftPadding: ui.du(3)
            rightPadding: ui.du(3)
            bottomPadding: ui.du(3)

            LineChart {
                id: days
                topMargin: ui.du(2)
                space: 8
                caption: Logic.text("Dieser Monat: grün = abgebucht, ocker = kommt noch", device.lang)
            }
            RowList { id: facts }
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
