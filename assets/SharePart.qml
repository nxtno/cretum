// Cretum for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// One part of ShareBar.qml.
Container {
    id: part
    property real thick: 5     // in design units

    function show(p, space) {
        var f = p.full === undefined ? 1 : p.full;
        width.spaceQuota = Math.max(0.01, p.ratio);
        leftMargin = device.rtl ? 0 : space;
        rightMargin = device.rtl ? space : 0;
        full.background = Color.create(p.color);
        full.visible = f > 0;
        fullPart.spaceQuota = Math.max(0.01, f);
        empty.visible = f < 1;
        emptyPart.spaceQuota = Math.max(0.01, 1 - f);
    }

    layoutProperties: StackLayoutProperties { id: width; spaceQuota: 1 }
    layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }

    Container {
        id: full
        leftMargin: 0
        rightMargin: 0
        preferredHeight: ui.du(part.thick)
        layoutProperties: StackLayoutProperties { id: fullPart; spaceQuota: 1 }
    }
    Container {
        id: empty
        leftMargin: 0
        rightMargin: 0
        preferredHeight: ui.du(part.thick)
        background: Color.create(Logic.color("track", device.dark))
        layoutProperties: StackLayoutProperties { id: emptyPart; spaceQuota: 1 }
    }
}
