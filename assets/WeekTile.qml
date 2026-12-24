import bb.cascades 1.3
import "logic.js" as Logic

// One place in WeekGrid: day on top, state or amount below.
Container {
    id: tile
    property int key: 0
    property alias title: titleLabel.text
    property alias value: valueLabel.text
    property string valueColor: Logic.COLORS.muted
    property bool summary: false
    property bool active: true
    property bool pressed: false
    signal tapped()

    layoutProperties: StackLayoutProperties { spaceQuota: 1 }
    leftMargin: ui.du(1.5)
    rightMargin: ui.du(1.5)
    minHeight: ui.du(Logic.tile(17))
    background: Color.create(pressed || (summary && active) ? Logic.COLORS.selected : Logic.COLORS.tile)
    layout: DockLayout {}

    Container {
        verticalAlignment: VerticalAlignment.Center
        leftPadding: ui.du(2.5)
        rightPadding: ui.du(1)
        Label {
            id: titleLabel
            bottomMargin: 0
            textStyle.fontSize: FontSize.Medium
        }
        Label {
            id: valueLabel
            textStyle.fontSize: FontSize.Small
            visible: text != ""
            topMargin: 0
            textStyle.color: Color.create(tile.summary ? Logic.COLORS.onSelected : tile.valueColor)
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
