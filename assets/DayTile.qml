import bb.cascades 1.3

// One day of the week: name, date and what was spent. A tap books on that day.
Container {
    id: tile
    property int dayKey: 0
    property alias name: nameLabel.text
    property alias day: dayLabel.text
    property alias amount: amountLabel.text
    property bool today: false
    property bool future: false
    signal tapped(int key)

    layoutProperties: StackLayoutProperties { spaceQuota: 1 }
    leftMargin: ui.du(0.5)
    rightMargin: ui.du(0.5)
    topPadding: ui.du(1)
    bottomPadding: ui.du(1)
    opacity: future ? 0.4 : 1
    background: Color.create(today ? "#DCEBC6" : "#F2F2F0")

    Label {
        id: nameLabel
        horizontalAlignment: HorizontalAlignment.Center
        bottomMargin: 0
        textStyle.base: SystemDefaults.TextStyles.SmallText
        textStyle.color: Color.create("#6B6B6B")
    }
    Label {
        id: dayLabel
        horizontalAlignment: HorizontalAlignment.Center
        topMargin: 0
        bottomMargin: 0
        textStyle.fontWeight: FontWeight.Bold
    }
    Label {
        id: amountLabel
        horizontalAlignment: HorizontalAlignment.Center
        topMargin: 0
        textStyle.base: SystemDefaults.TextStyles.SmallText
    }

    gestureHandlers: TapHandler {
        onTapped: {
            if (!tile.future) {
                tile.tapped(tile.dayKey);
            }
        }
    }
}
