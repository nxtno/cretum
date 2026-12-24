import bb.cascades 1.3
import "logic.js" as Logic

Page {
    id: page
    property int month: 0
    property alias dates: stepper
    property int shownRow: -1    // where the last chosen date is in the list
    signal edit(int bookingId)
    signal swiped(int step)

    function focusContent() {
        list.requestFocus();
    }

    function refresh() {
        if (!month) {
            month = Logic.thisMonth();
        }
        var m = Logic.monthBookings(month);
        stepper.show(m.title, m.rows.length ? m.rows.length + " Buchungen, " + m.sum : "Keine Buchungen",
            month < Logic.thisMonth(), month < Logic.thisMonth() ? month * 100 + 1 : Logic.todayKey());
        rows.clear();
        for (var i = 0; i < m.rows.length; i++) {
            rows.append(m.rows[i]);
        }
    }

    function showDay(day) {
        month = Logic.ymOf(day);
        refresh();
        shownRow = Logic.rowOfDay(Logic.monthBookings(month).rows, day);
        if (shownRow >= 0) {
            list.scrollToItem([shownRow], ScrollAnimation.None);
        }
    }

    function moveMonth(n) {
        month = Logic.addMonths(month, n);
        refresh();
    }

    titleBar: TitleBar { title: "Buchungen" }

    actions: [
        ActionItem {
            title: "Gehe zu Datum"
            imageSource: "asset:///images/ic_date.png"
            ActionBar.placement: ActionBarPlacement.OnBar
            onTriggered: stepper.choose()
        }
    ]

    SwipeArea {
        onSwiped: page.swiped(step)
        edge: true
        onPulled: stepper.pull(x)
        onReleased: stepper.release(cancelled)
        Container {
            horizontalAlignment: HorizontalAlignment.Fill
            leftPadding: ui.du(3)
            rightPadding: ui.du(3)
            topPadding: ui.du(1)
            bottomPadding: ui.du(2)
            DateStepper {
                id: stepper
                onClosed: page.focusContent()
                onMoved: page.moveMonth(step)
                onPicked: {
                    page.showDay(day);
                }
            }
        }
        ListView {
            id: list
            // The list has siblings, so the page does not pick it for keyboard scrolling by itself.
            scrollRole: ScrollRole.Main
            layoutProperties: StackLayoutProperties { spaceQuota: 1 }
            dataModel: ArrayDataModel { id: rows }
            listItemComponents: [
                ListItemComponent {
                    StandardListItem {
                        title: ListItemData.title
                        description: ListItemData.day + (ListItemData.detail ? "  " + ListItemData.detail : "")
                        status: ListItemData.amount
                    }
                }
            ]
            onTriggered: page.edit(rows.data(indexPath).id)
        }
    }
}
