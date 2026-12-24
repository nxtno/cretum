import bb.cascades 1.3
import "logic.js" as Logic

// Full-width button in one quiet colour, without the gradient of the system button.
Container {
    id: button
    property alias text: label.text
    property bool primary: false
    property bool danger: false
    property bool pressed: false
    signal clicked()

    horizontalAlignment: HorizontalAlignment.Fill
    minHeight: ui.du(Logic.tile(12))
    background: Color.create(primary ? (pressed ? Logic.COLORS.ok : Logic.COLORS.button) : (pressed ? Logic.COLORS.selected : Logic.COLORS.tile))
    layout: DockLayout {}

    Label {
        id: label
        textStyle.fontSize: FontSize.Large
        horizontalAlignment: HorizontalAlignment.Center
        verticalAlignment: VerticalAlignment.Center
        textStyle.fontWeight: FontWeight.W500
        textStyle.color: Color.create(button.primary ? "#FFFFFF" : (button.danger ? Logic.COLORS.bad : Logic.COLORS[""]))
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
