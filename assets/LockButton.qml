import bb.cascades 1.3
import "logic.js" as Logic

// Flat button on the dark PIN page.
Container {
    id: button
    property alias text: label.text
    property bool active: true
    property bool raised: false    // a little lighter than the page
    property bool pressed: false
    signal clicked()

    layoutProperties: StackLayoutProperties { spaceQuota: 1 }
    preferredHeight: ui.du(8)
    background: button.pressed ? Color.create(Logic.COLORS.button) : Color.create(1, 1, 1, button.raised ? 0.12 : 0.05)
    layout: DockLayout {}

    Label {
        id: label
        horizontalAlignment: HorizontalAlignment.Center
        verticalAlignment: VerticalAlignment.Center
        textStyle.fontSize: FontSize.Medium
        textStyle.fontWeight: FontWeight.W500
        textStyle.color: Color.create(button.active ? "#FFFFFF" : Logic.COLORS.onPanel)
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
            if (button.active) {
                button.clicked();
            }
        }
    }
}
