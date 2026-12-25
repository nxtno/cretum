// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// Full-width button in one quiet colour, without the gradient of the system button.
Container {
    id: button
    property alias text: label.text
    property bool primary: false
    property bool danger: false
    property bool low: false      // as high as a SegmentedControl, for pages that have both
    property bool pressed: false
    signal clicked()

    horizontalAlignment: HorizontalAlignment.Fill
    minHeight: ui.du(low ? 7.7 : Logic.tile(12))
    background: Color.create(primary ? (pressed ? Logic.color("pressed", device.dark) : Logic.color("button", device.dark)) : (pressed ? Logic.color("selected", device.dark) : Logic.color("tile", device.dark)))
    layout: DockLayout {}

    Label {
        id: label
        textStyle.fontSize: button.low ? FontSize.Small : FontSize.Large
        horizontalAlignment: HorizontalAlignment.Center
        verticalAlignment: VerticalAlignment.Center
        textStyle.fontWeight: FontWeight.W500
        textStyle.color: Color.create(button.primary ? "#FFFFFF" : (button.danger ? Logic.color("bad", device.dark) : Logic.color("", device.dark)))
    }

    onTouch: {
        if (event.isDown()) {
            pressed = true;
        } else if (event.isUp() || event.isCancel()) {
            pressed = false;
        }
    }
    gestureHandlers: TapHandler { onTapped: button.clicked() }
}
