import bb.cascades 1.3

// Choice of names, three per row.
Container {
    id: grid
    property bool compact: false
    property real space: 0       // height in du that all rows together may use, 0 = no limit
    signal picked(string value)

    function fill(names, selected) {
        var line, tile, i, j;
        removeAll();
        for (i = 0; i < names.length; i += 3) {
            line = lineDefinition.createObject();
            for (j = i; j < i + 3; j++) {
                tile = tileDefinition.createObject();
                tile.compact = compact;
                if (space > 0) {
                    tile.units = Math.min(tile.units, space / Math.ceil(names.length / 3) - 1.5);
                }
                tile.name = j < names.length ? names[j] : "";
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
                layout: StackLayout { orientation: LayoutOrientation.LeftToRight }
            }
        },
        ComponentDefinition {
            id: tileDefinition
            CategoryTile { onPicked: grid.choose(value) }
        }
    ]
}
