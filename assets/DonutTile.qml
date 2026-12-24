import bb.cascades 1.3
import "logic.js" as Logic

// A Pocket as a ring with the percentage in the middle.
Container {
    id: tile
    property string name
    property bool large: false
    signal tapped(string pocket)

    function show(p) {
        name = p.name;
        percentLabel.text = p.percent;
        statusLabel.text = p.status;
        statusLabel.textStyle.color = Color.create(p.color);
        amountLabel.text = p.amounts;
        donut.paint(ring, 300, p.ratio, p.ring, p.mark);
    }

    layoutProperties: StackLayoutProperties { spaceQuota: 1 }
    topPadding: ui.du(2)
    bottomPadding: ui.du(2)

    Container {
        horizontalAlignment: HorizontalAlignment.Center
        layout: DockLayout {}
        ImageView {
            id: ring
            preferredWidth: ui.du(24)
            preferredHeight: ui.du(24)
            scalingMethod: ScalingMethod.AspectFit
        }
        Label {
            id: percentLabel
            textStyle.fontSize: FontSize.Large
            horizontalAlignment: HorizontalAlignment.Center
            verticalAlignment: VerticalAlignment.Center
            textStyle.fontWeight: FontWeight.W500
        }
    }
    Label {
        textStyle.fontSize: FontSize.Large
        visible: !tile.large
        text: tile.name
        horizontalAlignment: HorizontalAlignment.Center
        bottomMargin: 0
    }
    Label {
        id: statusLabel
        horizontalAlignment: HorizontalAlignment.Center
        topMargin: 0
        bottomMargin: 0
        textStyle.fontSize: FontSize.Medium
    }
    Label {
        id: amountLabel
        visible: !tile.large
        horizontalAlignment: HorizontalAlignment.Center
        topMargin: 0
        textStyle.fontSize: FontSize.Medium
        textStyle.color: Color.create(Logic.COLORS.muted)
    }

    gestureHandlers: TapHandler { onTapped: tile.tapped(tile.name) }
}
