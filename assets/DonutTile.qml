// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// A Pocket as a ring with the percentage in the middle.
Container {
    id: tile
    property string name
    property bool large: false
    property real ringSize: 18   // in design units, set by PocketGrid
    signal tapped(string pocket)

    function show(p) {
        name = p.name;
        percentLabel.text = p.percent;
        statusLabel.text = p.status;
        statusLabel.textStyle.color = Color.create(p.color);
        amountLabel.text = p.amounts;
        donut.paint(ring, 300, p.ratio, p.ring, p.mark, Logic.color("track", device.dark), Logic.color("muted", device.dark));
    }

    layoutProperties: StackLayoutProperties { spaceQuota: 1 }
    topPadding: ui.du(1)
    bottomPadding: ui.du(1)

    Container {
        horizontalAlignment: HorizontalAlignment.Center
        layout: DockLayout {}
        ImageView {
            id: ring
            preferredWidth: ui.du(tile.ringSize)
            preferredHeight: ui.du(tile.ringSize)
            scalingMethod: ScalingMethod.AspectFit
        }
        Label {
            id: percentLabel
            textStyle.fontSize: tile.ringSize < 14 ? FontSize.XSmall : FontSize.Medium
            horizontalAlignment: HorizontalAlignment.Center
            verticalAlignment: VerticalAlignment.Center
            textStyle.fontWeight: FontWeight.W500
        }
    }
    Label {
        textStyle.fontSize: FontSize.Medium
        visible: !tile.large
        text: Logic.text(tile.name, device.lang)
        topMargin: ui.du(0.5)
        horizontalAlignment: HorizontalAlignment.Center
        bottomMargin: 0
    }
    Label {
        id: statusLabel
        horizontalAlignment: HorizontalAlignment.Center
        topMargin: 0
        bottomMargin: 0
        textStyle.fontSize: FontSize.Small
    }
    Label {
        id: amountLabel
        visible: !tile.large
        horizontalAlignment: HorizontalAlignment.Center
        topMargin: 0
        textStyle.fontSize: FontSize.Small
        textStyle.color: Color.create(Logic.color("muted", device.dark))
    }

    gestureHandlers: TapHandler { onTapped: tile.tapped(tile.name) }
}
