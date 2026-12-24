import bb.cascades 1.3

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
        donut.paint(ring, 300, p.ratio, p.color, p.mark);
    }

    layoutProperties: StackLayoutProperties { spaceQuota: 1 }
    topPadding: ui.du(1)
    bottomPadding: ui.du(1)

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
            horizontalAlignment: HorizontalAlignment.Center
            verticalAlignment: VerticalAlignment.Center
            textStyle.fontWeight: FontWeight.Bold
        }
    }
    Label {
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
        textStyle.base: SystemDefaults.TextStyles.SmallText
    }
    Label {
        id: amountLabel
        visible: !tile.large
        horizontalAlignment: HorizontalAlignment.Center
        topMargin: 0
        textStyle.base: SystemDefaults.TextStyles.SmallText
        textStyle.color: Color.create("#6B6B6B")
    }

    gestureHandlers: TapHandler { onTapped: tile.tapped(tile.name) }
}
