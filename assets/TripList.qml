// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3

// All trips, see goals() in logic.js.
Container {
    id: list
    signal tapped(int key)

    function fill(items) {
        removeAll();
        for (var i = 0; i < items.length; i++) {
            var row = rowDefinition.createObject();
            row.show(items[i]);
            add(row);
        }
    }

    horizontalAlignment: HorizontalAlignment.Fill

    attachedObjects: [
        ComponentDefinition {
            id: rowDefinition
            TripRow { onTapped: list.tapped(key) }
        }
    ]
}
