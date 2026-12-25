// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// Emergency fund, trips and debts, one segment each.
Page {
    id: page
    property bool stale: true   // see refresh() in main.qml
    property alias segment: segments.selectedIndex
    property int segmentCount: 3    // see moveTab() in main.qml
    signal swiped(int step)
    property alias swipes: area
    signal editFund()
    signal editTrip(int tripId)    // 0 = new
    signal editDebt(int debtId)    // 0 = new

    function focusContent() {
        area.takeFocus();
    }

    function refresh() {
        var g = Logic.goals();
        reach.text = g.reach;
        cells.fill(g.cells);
        cells.visible = g.cells.length > 0;
        fund.fill(g.fund);
        trips.fill(g.trips);
        tripSum.fill(g.tripSum);
        debts.fill(g.debts);
        stairs.visible = g.stairs.length > 0;
        if (stairs.visible) {
            stairs.fill(g.stairs, 0);
        }
        noTrips.visible = g.trips.length == 0;
        noDebts.visible = g.debts.length == 0;
        rule.text = g.rule;
    }

    titleBar: TitleBar { title: Logic.text("Ziele", device.lang) }

    actions: [
        // one item that changes with the segment
        ActionItem {
            title: page.segment == 0 ? Logic.text("Ziel ändern", device.lang) : (page.segment == 1 ? Logic.text("Neue Reise", device.lang) : Logic.text("Neue Schuld", device.lang))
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
        scroller: segments.selectedIndex == 0 ? fundScroll : (segments.selectedIndex == 1 ? tripScroll : debtScroll)
        leftPadding: ui.du(3)
        rightPadding: ui.du(3)
        topPadding: ui.du(2)

        SegmentBar {
            id: segments
            onSelectedIndexChanged: page.focusContent()
            SegmentPart { bar: segments; index: 0; text: Logic.text("Notgroschen", device.lang) }
            SegmentPart { bar: segments; index: 1; text: Logic.text("Reisen", device.lang) }
            SegmentPart { bar: segments; index: 2; text: Logic.text("Schulden", device.lang) }
        }
        ScrollView {
            id: fundScroll
            visible: segments.selectedIndex == 0
            scrollRole: ScrollRole.None     // keyboard swipes stay with the page
            layoutProperties: StackLayoutProperties { spaceQuota: 1 }
            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                topPadding: ui.du(1)
                TextLabel {
                    id: reach
                    textStyle.fontSize: FontSize.Large
                    bottomMargin: ui.du(1.5)
                }
                ShareBar {
                    id: cells
                    gap: 0.5
                    bottomMargin: ui.du(2)
                }
                RowList {
                    id: fund
                    onTapped: page.editFund()
                }
            }
        }
        ScrollView {
            id: tripScroll
            visible: segments.selectedIndex == 1
            scrollRole: ScrollRole.None     // keyboard swipes stay with the page
            layoutProperties: StackLayoutProperties { spaceQuota: 1 }
            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                topPadding: ui.du(1)
                TextLabel {
                    id: noTrips
                    text: Logic.text("Noch keine Reise.", device.lang)
                    textStyle.fontSize: FontSize.Medium
                    textStyle.color: Color.create(Logic.color("muted", device.dark))
                }
                TripList {
                    id: trips
                    onTapped: page.editTrip(key)
                }
                RowList {
                    id: tripSum
                }
            }
        }
        ScrollView {
            id: debtScroll
            visible: segments.selectedIndex == 2
            scrollRole: ScrollRole.None     // keyboard swipes stay with the page
            layoutProperties: StackLayoutProperties { spaceQuota: 1 }
            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                topPadding: ui.du(1)
                TextLabel {
                    id: noDebts
                    text: Logic.text("Keine Schulden.", device.lang)
                    textStyle.fontSize: FontSize.Medium
                    textStyle.color: Color.create(Logic.color("muted", device.dark))
                }
                ColumnChart {
                    id: stairs
                    space: 22
                }
                RowList {
                    id: debts
                    onTapped: page.editDebt(key)
                }
                TextLabel {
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
