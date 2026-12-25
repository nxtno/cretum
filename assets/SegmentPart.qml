// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// One segment inside a SegmentBar: a green line below the chosen one.
Container {
    id: part
    property variant bar: null      // the SegmentBar around it
    property int index: 0
    property alias text: label.text
    property bool chosen: bar ? bar.selectedIndex == index : false

    layoutProperties: StackLayoutProperties { spaceQuota: 1 }
    leftMargin: 0
    rightMargin: 0
    minHeight: ui.du(7.7)
    background: Color.create(Logic.color(chosen ? "selected" : "tile", device.dark))
    layout: DockLayout {}

    Label {
        id: label
        horizontalAlignment: HorizontalAlignment.Center
        verticalAlignment: VerticalAlignment.Center
        textStyle.fontSize: FontSize.Small
        textStyle.fontWeight: part.chosen ? FontWeight.W500 : FontWeight.Normal
        textStyle.color: Color.create(Logic.color(part.chosen ? "" : "muted", device.dark))
    }
    Container {
        visible: part.chosen
        horizontalAlignment: HorizontalAlignment.Fill
        verticalAlignment: VerticalAlignment.Bottom
        minHeight: ui.du(0.6)
        background: Color.create(Logic.color("button", device.dark))
    }

    gestureHandlers: TapHandler { onTapped: part.bar.selectedIndex = part.index }
}
