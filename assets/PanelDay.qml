// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// One day in DatePanel.qml. key 0 = empty place before or after the month.
Container {
    id: cell
    property int key: 0
    property bool open: false      // days in the future cannot be chosen
    property bool chosen: false
    property bool today: false
    property alias text: label.text
    signal tapped(int key)

    layoutProperties: StackLayoutProperties { spaceQuota: 1 }
    preferredHeight: ui.du(8.5)
    background: Color.create(chosen ? Logic.color("green", device.dark) : Logic.color("panel", device.dark))
    layout: DockLayout {}

    Label {
        id: label
        horizontalAlignment: HorizontalAlignment.Center
        verticalAlignment: VerticalAlignment.Center
        textStyle.fontSize: FontSize.Large
        textStyle.fontWeight: cell.today || cell.chosen ? FontWeight.W500 : FontWeight.Normal
        textStyle.color: Color.create(cell.today && !cell.chosen ? Logic.color("onPanelGreen", device.dark) : (cell.open ? "#FFFFFF" : Logic.color("onPanelOff", device.dark)))
    }
    gestureHandlers: TapHandler {
        onTapped: {
            if (cell.open) {
                cell.tapped(cell.key);
            }
        }
    }
}
