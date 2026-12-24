import bb.cascades 1.3
import "logic.js" as Logic

// One month in ColumnChart.qml: a bar, a line for comparison and the letter of the month.
Container {
    id: column
    property int index: 0
    property bool selected: false
    property real space: 22      // height of a full bar in design units
    signal tapped(int index)

    function show(c) {
        bar.preferredHeight = ui.du(space * c.ratio);
        bar.visible = c.ratio > 0;
        bar.background = Color.create(c.color);
        line.visible = c.mark > 0;
        line.bottomPadding = ui.du(space * c.mark);
        letter.text = c.label;
    }

    layoutProperties: StackLayoutProperties { spaceQuota: 1 }
    leftMargin: ui.du(0.5)
    rightMargin: ui.du(0.5)
    topPadding: ui.du(1)
    background: Color.create(selected ? Logic.COLORS.selected : Logic.COLORS.tile)

    Container {
        horizontalAlignment: HorizontalAlignment.Fill
        leftPadding: ui.du(1.5)
        rightPadding: ui.du(1.5)
        preferredHeight: ui.du(column.space + 0.5)
        layout: DockLayout {}
        Container {
            id: bar
            horizontalAlignment: HorizontalAlignment.Fill
            verticalAlignment: VerticalAlignment.Bottom
        }
        Container {
            id: line
            horizontalAlignment: HorizontalAlignment.Fill
            verticalAlignment: VerticalAlignment.Bottom
            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                preferredHeight: 4
                background: Color.create(Logic.COLORS[""])
            }
        }
    }
    Label {
        id: letter
        horizontalAlignment: HorizontalAlignment.Center
        textStyle.fontSize: FontSize.Small
        textStyle.fontWeight: column.selected ? FontWeight.W500 : FontWeight.Normal
    }

    gestureHandlers: TapHandler { onTapped: column.tapped(column.index) }
}
