// Cretum for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// One bar made of parts: how something is divided, or months that are filled one after the other.
Container {
    id: bar
    property real gap: 0     // between the parts, in design units
    property real thick: 5

    // parts: ratio = width, color, full = filled share of the part (default 1)
    function fill(parts) {
        removeAll();
        for (var i = 0; i < parts.length; i++) {
            var p = partDefinition.createObject();
            p.thick = thick;
            p.show(parts[i], i > 0 ? ui.du(gap) : 0);
            add(p);
        }
    }

    horizontalAlignment: HorizontalAlignment.Fill
    layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }

    attachedObjects: [
        ComponentDefinition {
            id: partDefinition
            SharePart {}
        }
    ]
}
