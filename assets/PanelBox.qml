// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// One language in LanguagePanel.qml, the current one is green. lang "" = empty place.
Container {
    id: box
    property string lang
    property alias text: label.text
    signal tapped(string lang)

    layoutProperties: StackLayoutProperties { spaceQuota: 1 }
    leftMargin: ui.du(1.5)
    rightMargin: ui.du(1.5)
    preferredHeight: ui.du(13)
    opacity: lang == "" ? 0 : 1
    background: Color.create(lang == device.lang ? Logic.color("green", device.dark) : Logic.color("panelBox", device.dark))
    layout: DockLayout {}
    Label {
        id: label
        horizontalAlignment: HorizontalAlignment.Center
        verticalAlignment: VerticalAlignment.Center
        textStyle.fontSize: FontSize.Large
        textStyle.color: Color.create("#FFFFFF")
    }
    gestureHandlers: TapHandler { onTapped: box.tapped(box.lang) }
}
