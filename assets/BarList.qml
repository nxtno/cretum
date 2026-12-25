// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3

// Bars below each other. The rows get lower when there are many, the list never gets higher than its space.
Container {
    id: list
    property real space: 64      // height in design units
    property bool wideNames: false
    signal tapped(int index)

    function fill(items) {
        removeAll();
        for (var i = 0; i < items.length; i++) {
            var row = rowDefinition.createObject();
            row.index = i;
            row.wideName = wideNames;
            row.chosen = items[i].chosen === true;
            row.show(items[i], Math.min(9, space / items.length));
            add(row);
        }
    }

    horizontalAlignment: HorizontalAlignment.Fill

    attachedObjects: [
        ComponentDefinition {
            id: rowDefinition
            BarRow { topMargin: 0; bottomMargin: 0; onTapped: list.tapped(index) }
        }
    ]
}
