// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3

// All Pockets in one half of the page. The more there are, the more columns and the smaller the rings.
Container {
    id: grid
    property real areaWidth: 60    // in design units
    property real areaHeight: 90
    property int shown: 0
    property int columns: 1
    signal tapped(string pocket)

    function fill(list) {
        var i;
        if (list.length != shown) {
            build(list.length);
        }
        for (i = 0; i < list.length; i++) {
            at(Math.floor(i / columns)).at(i % columns).show(list[i]);
        }
    }

    function build(n) {
        var line, tile, i, j, lines, size;
        removeAll();
        shown = n;
        columns = n <= 2 ? 1 : (n <= 6 ? 2 : (n <= 12 ? 3 : 4));
        lines = Math.ceil(n / columns);
        // 12 units for the name and the two small lines below the ring
        size = Math.max(7, Math.min(30, areaWidth / columns * 0.7, areaHeight / lines - 12));
        for (i = 0; i < lines; i++) {
            line = lineDefinition.createObject();
            line.preferredHeight = ui.du(areaHeight / lines);
            for (j = 0; j < columns; j++) {
                tile = tileDefinition.createObject();
                tile.ringSize = size;
                tile.opacity = i * columns + j < n ? 1 : 0;
                line.add(tile);
            }
            add(line);
        }
    }

    attachedObjects: [
        ComponentDefinition {
            id: lineDefinition
            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
            }
        },
        ComponentDefinition {
            id: tileDefinition
            DonutTile {
                onTapped: {
                    if (pocket != "") {
                        grid.tapped(pocket);
                    }
                }
            }
        }
    ]
}
