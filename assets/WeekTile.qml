// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// One place in WeekGrid: day on top, state or amount below.
Container {
    id: tile
    property int key: 0
    property alias title: titleLabel.text
    property alias value: valueLabel.text
    property string valueColor: Logic.color("muted", device.dark)
    property bool summary: false
    property bool active: true
    property bool pressed: false
    signal tapped()

    layoutProperties: StackLayoutProperties { spaceQuota: 1 }
    leftMargin: ui.du(1.5)
    rightMargin: ui.du(1.5)
    minHeight: ui.du(Logic.tile(17))
    background: Color.create(pressed || (summary && active) ? Logic.color("selected", device.dark) : Logic.color("tile", device.dark))
    layout: DockLayout {}

    Container {
        verticalAlignment: VerticalAlignment.Center
        leftPadding: ui.du(2.5)
        rightPadding: ui.du(1)
        TextLabel {
            id: titleLabel
            bottomMargin: 0
            textStyle.fontSize: FontSize.Medium
        }
        TextLabel {
            id: valueLabel
            textStyle.fontSize: FontSize.Small
            visible: text != ""
            topMargin: 0
            textStyle.color: Color.create(tile.summary ? Logic.color("onSelected", device.dark) : tile.valueColor)
        }
    }

    onTouch: {
        if (event.isDown()) {
            pressed = active;
        } else if (event.isUp() || event.isCancel()) {
            pressed = false;
        }
    }
    gestureHandlers: TapHandler {
        onTapped: {
            if (tile.active) {
                tile.tapped();
            }
        }
    }
}
