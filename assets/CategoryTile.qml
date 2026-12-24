import bb.cascades 1.3

Container {
    id: tile
    property string name
    property bool selected: false
    signal picked(string value)

    layoutProperties: StackLayoutProperties { spaceQuota: 1 }
    leftMargin: ui.du(0.5)
    rightMargin: ui.du(0.5)
    minHeight: ui.du(9)
    opacity: name == "" ? 0 : 1
    background: Color.create(selected ? "#5E9A12" : "#EBEBE8")
    layout: DockLayout {}

    Label {
        text: tile.name
        horizontalAlignment: HorizontalAlignment.Center
        verticalAlignment: VerticalAlignment.Center
        textStyle.color: Color.create(tile.selected ? "#FFFFFF" : "#262626")
    }

    gestureHandlers: TapHandler {
        onTapped: {
            if (tile.name != "") {
                tile.picked(tile.name);
            }
        }
    }
}
