// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3

// Assets below each other with their gain or loss, see wealthAssets() in logic.js.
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
            GainRow { onTapped: list.tapped(key) }
        }
    ]
}
