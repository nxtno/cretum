import bb.cascades 1.3
import "logic.js" as Logic

// Wishes that have to wait a few days before they may be bought. What can be decided is at the top.
Page {
    id: page
    property bool stale: true   // see refresh() in main.qml
    signal swiped(int step)
    signal edit(int wishId)    // 0 = new
    signal rules()

    function focusContent() {
        area.takeFocus();
    }

    function refresh() {
        var w = Logic.wishes();
        facts.fill(w.facts);
        rows.fill(w.rows);
        rule.text = w.rule;
        empty.visible = w.rows.length == 0;
    }

    titleBar: TitleBar { title: Logic.text("Warteliste", device.lang) }

    actions: [
        ActionItem {
            title: Logic.text("Neuer Wunsch", device.lang)
            imageSource: "asset:///images/ic_add.png"
            ActionBar.placement: ActionBarPlacement.OnBar
            onTriggered: page.edit(0)
        },
        ActionItem {
            title: Logic.text("Regeln", device.lang)
            imageSource: "asset:///images/ic_edit.png"
            ActionBar.placement: ActionBarPlacement.OnBar
            onTriggered: page.rules()
        }
    ]

    ScrollView {
        SwipeArea {
            id: area
            onSwiped: page.swiped(step)
            leftPadding: ui.du(3)
            rightPadding: ui.du(3)
            bottomPadding: ui.du(3)

            RowList { id: facts }
            TextLabel {
                id: rule
                multiline: true
                textStyle.fontSize: FontSize.Small
                textStyle.color: Color.create(Logic.color("muted", device.dark))
            }
            SectionTitle { title: Logic.text("Wünsche", device.lang) }
            TextLabel {
                id: empty
                multiline: true
                text: Logic.text("Keine Wünsche. Gut so.", device.lang)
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
