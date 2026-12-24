import bb.cascades 1.3
import "logic.js" as Logic

Page {
    id: page
    property int month: 0
    signal edit(int bookingId)

    function refresh() {
        if (!month) {
            month = Logic.thisMonth();
        }
        var m = Logic.monthBookings(month);
        monthLabel.text = m.title;
        sumLabel.text = m.rows.length ? m.rows.length + " Buchungen, " + m.sum : "Keine Buchungen";
        nextMonth.enabled = month < Logic.thisMonth();
        rows.clear();
        for (var i = 0; i < m.rows.length; i++) {
            rows.append(m.rows[i]);
        }
    }

    function moveMonth(n) {
        month = Logic.addMonths(month, n);
        refresh();
    }

    titleBar: TitleBar { title: "Buchungen" }

    Container {
        Container {
            horizontalAlignment: HorizontalAlignment.Fill
            leftPadding: ui.du(2)
            rightPadding: ui.du(2)
            topPadding: ui.du(1)
            bottomPadding: ui.du(1)
            layout: StackLayout { orientation: LayoutOrientation.LeftToRight }
            Button {
                text: "<"
                preferredWidth: ui.du(12)
                onClicked: page.moveMonth(-1)
            }
            Container {
                verticalAlignment: VerticalAlignment.Center
                layoutProperties: StackLayoutProperties { spaceQuota: 1 }
                Label {
                    id: monthLabel
                    textStyle.fontSize: FontSize.Large
                    horizontalAlignment: HorizontalAlignment.Center
                    bottomMargin: 0
                    textStyle.fontWeight: FontWeight.W500
                }
                Label {
                    id: sumLabel
                    horizontalAlignment: HorizontalAlignment.Center
                    topMargin: 0
                    textStyle.fontSize: FontSize.Medium
                    textStyle.color: Color.create(Logic.COLORS.muted)
                }
            }
            Button {
                id: nextMonth
                text: ">"
                preferredWidth: ui.du(12)
                onClicked: page.moveMonth(1)
            }
        }
        ListView {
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
