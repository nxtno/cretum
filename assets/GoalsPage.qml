import bb.cascades 1.3
import "logic.js" as Logic

// Emergency fund, trips and debts.
Page {
    id: page
    signal swiped(int step)
    signal editFund()
    signal editTrip(int tripId)    // 0 = new
    signal editDebt(int debtId)    // 0 = new

    function focusContent() {
        area.takeFocus();
    }

    function refresh() {
        var g = Logic.goals();
        fund.fill(g.fund);
        trips.fill(g.trips);
        debts.fill(g.debts);
        noTrips.visible = g.trips.length == 0;
        noDebts.visible = g.debts.length == 0;
        rule.text = g.rule;
    }

    titleBar: TitleBar { title: "Ziele" }

    actions: [
        ActionItem {
            title: "Neue Reise"
            imageSource: "asset:///images/ic_add.png"
            ActionBar.placement: ActionBarPlacement.OnBar
            onTriggered: page.editTrip(0)
        },
        ActionItem {
            title: "Neue Schuld"
            imageSource: "asset:///images/ic_add.png"
            ActionBar.placement: ActionBarPlacement.OnBar
            onTriggered: page.editDebt(0)
        }
    ]

    ScrollView {
        SwipeArea {
            id: area
            onSwiped: page.swiped(step)
            leftPadding: ui.du(3)
            rightPadding: ui.du(3)
            bottomPadding: ui.du(3)

            SectionTitle { title: "Notgroschen" }
            RowList {
                id: fund
                onTapped: page.editFund()
            }
            SectionTitle { title: "Reisen" }
            Label {
                id: noTrips
                text: "Noch keine Reise."
                textStyle.fontSize: FontSize.Medium
                textStyle.color: Color.create(Logic.COLORS.muted)
            }
            RowList {
                id: trips
                onTapped: page.editTrip(key)
            }
            SectionTitle { title: "Schulden" }
            Label {
                id: noDebts
                text: "Keine Schulden."
                textStyle.fontSize: FontSize.Medium
                textStyle.color: Color.create(Logic.COLORS.muted)
            }
            RowList {
                id: debts
                onTapped: page.editDebt(key)
            }
            Label {
                id: rule
                visible: text != ""
                multiline: true
                textStyle.fontSize: FontSize.Small
                textStyle.color: Color.create(Logic.COLORS.muted)
            }
        }
    }
}
