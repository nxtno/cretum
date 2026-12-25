// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

Container {
    id: tile
    property string name
    property bool selected: false
    property bool compact: false
    property bool faded: false
    property real units: Logic.tile(compact ? 9.5 : 11)
    signal picked(string value)

    layoutProperties: StackLayoutProperties { spaceQuota: 1 }
    leftMargin: ui.du(1.5)
    rightMargin: ui.du(1.5)
    minHeight: ui.du(units)
    opacity: name == "" ? 0 : (faded ? 0.45 : 1)
    background: Color.create(selected ? Logic.color("selected", device.dark) : Logic.color("tile", device.dark))
    layout: DockLayout {}

    Label {
        textStyle.fontSize: tile.compact ? FontSize.Medium : FontSize.Large
        text: Logic.text(tile.name, device.lang)
        horizontalAlignment: HorizontalAlignment.Center
        verticalAlignment: VerticalAlignment.Center
        textStyle.fontWeight: tile.selected ? FontWeight.W500 : FontWeight.Normal
        textStyle.color: Color.create(tile.selected ? Logic.color("onSelected", device.dark) : Logic.color("", device.dark))
    }

    gestureHandlers: TapHandler {
        onTapped: {
            if (tile.name != "") {
                tile.picked(tile.name);
            }
        }
    }
}
