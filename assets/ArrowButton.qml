// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// An arrow of the date control. The Button of the system can take the focus, and with it the swipes of the keyboard.
Container {
    id: button
    property alias text: label.text
    property bool usable: true
    property bool pressed: false
    signal clicked()

    leftMargin: ui.du(0.5)
    rightMargin: ui.du(0.5)
    preferredWidth: ui.du(Logic.tile(12))
    minHeight: ui.du(Logic.tile(9))
    background: Color.create(Logic.color(pressed && usable ? "selected" : "tile", device.dark))
    layout: DockLayout {}

    Label {
        id: label
        horizontalAlignment: HorizontalAlignment.Center
        verticalAlignment: VerticalAlignment.Center
        opacity: button.usable ? 1 : 0.3
        textStyle.fontSize: FontSize.Large
        textStyle.color: Color.create(Logic.color("", device.dark))
    }

    onTouch: {
        if (event.isDown()) {
            pressed = true;
        } else if (event.isUp() || event.isCancel()) {
            pressed = false;
        }
    }
    gestureHandlers: TapHandler {
        onTapped: {
            if (button.usable) {
                button.clicked();
            }
        }
    }
}
