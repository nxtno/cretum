import bb.cascades 1.3
import "logic.js" as Logic

// Emergency fund, trips and debts, one segment each.
Page {
    id: page
    property alias segment: segments.selectedIndex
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
        // one item that changes with the segment
        ActionItem {
            title: page.segment == 0 ? "Ziel ändern" : (page.segment == 1 ? "Neue Reise" : "Neue Schuld")
            imageSource: page.segment == 0 ? "asset:///images/ic_edit.png" : "asset:///images/ic_add.png"
            ActionBar.placement: ActionBarPlacement.OnBar
            onTriggered: {
                if (page.segment == 0) {
                    page.editFund();
                } else if (page.segment == 1) {
                    page.editTrip(0);
                } else {
                    page.editDebt(0);
                }
            }
        }
    ]

    SwipeArea {
        id: area
        verticalAlignment: VerticalAlignment.Fill
        onSwiped: page.swiped(step)
        leftPadding: ui.du(3)
        rightPadding: ui.du(3)
        topPadding: ui.du(2)

        SegmentedControl {
            id: segments
            horizontalAlignment: HorizontalAlignment.Fill
            Option { text: "Notgroschen" }
            Option { text: "Reisen" }
            Option { text: "Schulden" }
        }
        ScrollView {
            visible: segments.selectedIndex == 0
            scrollRole: ScrollRole.None     // keyboard swipes stay with the page
            layoutProperties: StackLayoutProperties { spaceQuota: 1 }
            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                topPadding: ui.du(1)
                RowList {
                    id: fund
                    onTapped: page.editFund()
                }
            }
        }
        ScrollView {
            visible: segments.selectedIndex == 1
            scrollRole: ScrollRole.None     // keyboard swipes stay with the page
            layoutProperties: StackLayoutProperties { spaceQuota: 1 }
            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                topPadding: ui.du(1)
                Label {
                    id: noTrips
                    text: "Noch keine Reise."
                    textStyle.fontSize: FontSize.Medium
                    textStyle.color: Color.create(Logic.color("muted", device.dark))
                }
                RowList {
                    id: trips
                    onTapped: page.editTrip(key)
                }
            }
        }
        ScrollView {
            visible: segments.selectedIndex == 2
            scrollRole: ScrollRole.None     // keyboard swipes stay with the page
            layoutProperties: StackLayoutProperties { spaceQuota: 1 }
            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                topPadding: ui.du(1)
                Label {
                    id: noDebts
                    text: "Keine Schulden."
                    textStyle.fontSize: FontSize.Medium
                    textStyle.color: Color.create(Logic.color("muted", device.dark))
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
                    textStyle.color: Color.create(Logic.color("muted", device.dark))
                }
            }
        }
    }
}
