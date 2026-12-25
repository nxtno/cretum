// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// Large text to tap in DatePanel.qml, like an entry of the system menu
Container {
    id: entry
    property alias text: label.text
    property bool active: true
    signal tapped()

    preferredHeight: ui.du(11)
    layout: DockLayout {}
    Label {
        id: label
        horizontalAlignment: HorizontalAlignment.Center
        verticalAlignment: VerticalAlignment.Center
        textStyle.fontSize: FontSize.Large
        textStyle.fontWeight: FontWeight.W500
        textStyle.color: Color.create(entry.active ? "#FFFFFF" : Logic.color("onPanelOff", device.dark))
    }
    gestureHandlers: TapHandler {
        onTapped: {
            if (entry.active) {
                entry.tapped();
            }
        }
    }
}
