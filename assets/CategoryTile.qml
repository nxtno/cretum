import bb.cascades 1.3
import "logic.js" as Logic

Container {
    id: tile
    property string name
    property bool selected: false
    signal picked(string value)

    layoutProperties: StackLayoutProperties { spaceQuota: 1 }
    leftMargin: ui.du(0.5)
    rightMargin: ui.du(0.5)
    minHeight: ui.du(11)
    opacity: name == "" ? 0 : 1
    background: Color.create(selected ? Logic.COLORS.selected : Logic.COLORS.tile)
    layout: DockLayout {}

    Label {
        textStyle.fontSize: FontSize.Large
        text: tile.name
        horizontalAlignment: HorizontalAlignment.Center
        verticalAlignment: VerticalAlignment.Center
        textStyle.fontWeight: tile.selected ? FontWeight.W500 : FontWeight.Normal
        textStyle.color: Color.create(tile.selected ? Logic.COLORS.onSelected : Logic.COLORS[""])
    }

    gestureHandlers: TapHandler {
        onTapped: {
            if (tile.name != "") {
                tile.picked(tile.name);
            }
        }
    }
}
