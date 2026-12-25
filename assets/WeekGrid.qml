// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// The seven days of the week in two columns, large enough for a thumb.
// The eighth place marks all empty days at once.
Container {
    id: grid
    signal tapped(int key)
    signal fillEmpty()

    function fill(rows, empty) {
        var i, tile;
        for (i = 0; i < 7; i++) {
            tile = at(Math.floor(i / 2)).at(i % 2);
            tile.key = rows[i].key;
            tile.title = rows[i].title;
            tile.value = rows[i].value;
            tile.valueColor = rows[i].color;
        }
        tile = at(3).at(1);
        tile.active = empty > 0;
        tile.title = empty > 0 ? Logic.text("Alle leeren Tage", device.lang) : Logic.text("Alles erfasst", device.lang);
        tile.value = empty > 0 ? Logic.text("nichts ausgegeben", device.lang) : "";
    }

    horizontalAlignment: HorizontalAlignment.Fill
    topMargin: ui.du(2)

    Container {
        horizontalAlignment: HorizontalAlignment.Fill
        layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
        WeekTile { onTapped: grid.tapped(key) }
        WeekTile { onTapped: grid.tapped(key) }
    }
    Container {
        horizontalAlignment: HorizontalAlignment.Fill
        topMargin: ui.du(1.5)
        layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
        WeekTile { onTapped: grid.tapped(key) }
        WeekTile { onTapped: grid.tapped(key) }
    }
    Container {
        horizontalAlignment: HorizontalAlignment.Fill
        topMargin: ui.du(1.5)
        layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
        WeekTile { onTapped: grid.tapped(key) }
        WeekTile { onTapped: grid.tapped(key) }
    }
    Container {
        horizontalAlignment: HorizontalAlignment.Fill
        topMargin: ui.du(1.5)
        layout: StackLayout { orientation: device.leftHanded ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
        WeekTile { onTapped: grid.tapped(key) }
        WeekTile { summary: true; onTapped: grid.fillEmpty() }
    }
}
