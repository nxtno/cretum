// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

Page {
    id: page
    property bool stale: true   // see refresh() in main.qml
    property int month: 0
    property variant filter: null    // made by makeFilter() in logic.js
    property alias dates: stepper
    property int shownRow: -1    // where the last chosen date is in the list
    signal edit(int bookingId)
    signal hold(int bookingId)
    signal swiped(int step)
    property alias swipes: area
    signal menu()
    signal search()

    function focusContent() {
        if (rows.size() > 0) {
            list.requestFocus();
        } else {
            area.takeFocus();   // an empty list cannot keep it
        }
    }

    function refresh() {
        if (!month) {
            month = Logic.thisMonth();
        }
        if (!filter) {
            filter = Logic.makeFilter("", "", 0, 0, 0);
        }
        var now = Logic.thisMonth(), m = Logic.bookingList(month, filter);
        var next = filter.period == 0 ? month < now : filter.period == 1 && Math.floor(month / 100) < Logic.thisYear();
        stepper.show(m.title, m.info, next, month < now ? month * 100 + 1 : Logic.todayKey());
        stepper.backAllowed = filter.period != 2;
        activeRow.visible = m.active != "";
        activeLabel.text = Logic.T("Filter: {0}", m.active);
        rows.clear();
        for (var i = 0; i < m.rows.length; i++) {
            rows.append(m.rows[i]);
        }
    }

    function setFilter(f) {
        filter = f;
        refresh();
    }

    // A day belongs to a month, so this leaves the list of a year or of everything.
    function showDay(day) {
        month = Logic.ymOf(day);
        filter = Logic.makeFilter(filter.words, filter.pocket, filter.amount, 0, filter.order);
        refresh();
        shownRow = filter.order == 0 ? Logic.rowOfDay(Logic.bookingList(month, filter).rows, day) : -1;
        if (shownRow >= 0) {
            list.scrollToItem([shownRow], ScrollAnimation.None);
        }
    }

    function moveMonth(n) {
        var now = Logic.thisMonth();
        month = Math.min(now, Logic.addMonths(month, filter.period == 1 ? 12 * n : n));
        refresh();
    }

    titleBar: TitleBar { title: Logic.text("Buchungen", device.lang) }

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
            SwipeArea {
                id: area
                verticalAlignment: VerticalAlignment.Fill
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
                    Container {
                        id: activeRow
                        horizontalAlignment: HorizontalAlignment.Fill
                        layout: StackLayout { orientation: device.leftHanded ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
                        TextLabel {
                            id: activeLabel
                            verticalAlignment: VerticalAlignment.Center
                            layoutProperties: StackLayoutProperties { spaceQuota: 1 }
                            textStyle.fontSize: FontSize.Small
                            textStyle.color: Color.create(Logic.color("warn", device.dark))
                        }
                        Button {
                            text: Logic.text("Entfernen", device.lang)
                            preferredWidth: ui.du(24)
                            onClicked: {
                                page.setFilter(Logic.makeFilter("", "", 0, page.filter.period, 0));
                                page.focusContent();   // this button is gone now
                            }
                        }
                    }
                }
                ListView {
                    id: list
                    // The list has siblings, so the page does not pick it for keyboard scrolling by itself.
                    scrollRole: ScrollRole.Main
                    layoutProperties: StackLayoutProperties { spaceQuota: 1 }
                    dataModel: ArrayDataModel { id: rows }

                    // called by the items, they do not see the page
                    function held(id) {
                        area.stop();
                        page.hold(id);
                    }

                    listItemComponents: [
                        ListItemComponent {
                            StandardListItem {
                                id: item
                                title: ListItemData.title
                                description: ListItemData.day + (ListItemData.detail ? "  " + ListItemData.detail : "")
                                status: ListItemData.amount
                                gestureHandlers: LongPressHandler { onLongPressed: item.ListItem.view.held(ListItemData.id) }
                            }
                        }
                    ]
                    onTriggered: page.edit(rows.data(indexPath).id)
                }
            }
        }
        BottomBar {
            onMenu: page.menu()
            onCornerTapped: stepper.choose()
            middle: "search"
            middleText: Logic.text("Suchen", device.lang)
            onMiddleTapped: page.search()
        }
    }
}
