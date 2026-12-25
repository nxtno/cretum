// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// Choice of names in rows.
Container {
    id: grid
    property bool compact: false
    property int columns: 3
    property bool showHidden: false   // fades hidden categories
    property real space: 0       // height in du for all rows together, 0 = no limit
    signal picked(string value)

    function fill(names, selected) {
        var line, tile, i, j;
        removeAll();
        for (i = 0; i < names.length; i += columns) {
            line = lineDefinition.createObject();
            for (j = i; j < i + columns; j++) {
                tile = tileDefinition.createObject();
                tile.compact = compact;
                if (space > 0) {
                    tile.units = Math.max(6, Math.min(tile.units, space / Math.ceil(names.length / columns) - 1.5));
                }
                tile.name = j < names.length ? names[j] : "";
                tile.faded = showHidden && Logic.isHidden(tile.name);
                tile.selected = tile.name != "" && tile.name == selected;
                line.add(tile);
            }
            add(line);
        }
    }

    function choose(name) {
        var i, j, line;
        for (i = 0; i < count(); i++) {
            line = at(i);
            for (j = 0; j < line.count(); j++) {
                line.at(j).selected = line.at(j).name == name;
            }
        }
        picked(name);
    }

    horizontalAlignment: HorizontalAlignment.Fill

    attachedObjects: [
        ComponentDefinition {
            id: lineDefinition
            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                topMargin: ui.du(1.5)
                layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
            }
        },
        ComponentDefinition {
            id: tileDefinition
            CategoryTile { onPicked: grid.choose(value) }
        }
    ]
}
