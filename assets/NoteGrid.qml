// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3

// Sticky notes in rows: up to six large ones, more of them are smaller, so that twelve fit on the page.
Container {
    id: grid
    signal tapped(int key)

    function fill(notes) {
        var columns = notes.length > 6 ? 4 : 3, line, tile, i, j;
        removeAll();
        for (i = 0; i < notes.length; i += columns) {
            line = lineDefinition.createObject();
            for (j = i; j < i + columns; j++) {
                tile = tileDefinition.createObject();
                tile.preferredHeight = ui.du(columns == 3 ? 29 : 20);
                if (j < notes.length) {
                    tile.key = notes[j].key;
                    tile.title = notes[j].title;
                    tile.price = notes[j].price;
                    tile.status = notes[j].status;
                    tile.paper = notes[j].paper;
                    tile.decide = notes[j].decide;
                }
                line.add(tile);
            }
            add(line);
        }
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
            NoteTile { onTapped: grid.tapped(key) }
        }
    ]
}
