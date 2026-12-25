// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3

// Rows made by item() in logic.js. Rows with a key can be tapped.
Container {
    id: list
    signal tapped(int key)
    signal held(int key)

    function fill(items) {
        removeAll();
        for (var i = 0; i < items.length; i++) {
            var row = rowDefinition.createObject();
            row.key = items[i].key;
            row.title = items[i].title;
            row.detail = items[i].detail;
            row.value = items[i].value;
            row.valueColor = items[i].color;
            row.ratio = items[i].ratio;
            add(row);
        }
    }

    horizontalAlignment: HorizontalAlignment.Fill

    attachedObjects: [
        ComponentDefinition {
            id: rowDefinition
            ValueRow {
                onTapped: list.tapped(key)
                onHeld: list.held(key)
            }
        }
    ]
}
