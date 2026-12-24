import bb.cascades 1.3
import "logic.js" as Logic

// One day of the week, like in the BlackBerry calendar: name, date and what was spent. A tap books on that day.
Container {
    id: tile
    property int dayKey: 0
    property alias name: nameLabel.text
    property alias day: dayLabel.text
    property alias amount: amountLabel.text
    property bool today: false
    property bool future: false
    property string textColor: today ? "#FFFFFF" : (future ? "#9A9A96" : Logic.COLORS[""])
    signal tapped(int key)

    layoutProperties: StackLayoutProperties { spaceQuota: 1 }
    topPadding: ui.du(1.5)
    bottomPadding: ui.du(1.5)
    background: Color.create(today ? Logic.COLORS.green : Logic.COLORS.tile)

    Label {
        id: nameLabel
        horizontalAlignment: HorizontalAlignment.Center
        bottomMargin: 0
        textStyle.fontSize: FontSize.Medium
        textStyle.fontWeight: FontWeight.W500
        textStyle.color: Color.create(tile.textColor)
    }
    Label {
        id: dayLabel
        horizontalAlignment: HorizontalAlignment.Center
        topMargin: 0
        bottomMargin: 0
        textStyle.fontSize: FontSize.XLarge
        textStyle.fontWeight: FontWeight.W300
        textStyle.color: Color.create(tile.textColor)
    }
    Label {
        id: amountLabel
        horizontalAlignment: HorizontalAlignment.Center
        topMargin: 0
        textStyle.fontSize: FontSize.Medium
        textStyle.color: Color.create(tile.textColor)
    }

    gestureHandlers: TapHandler {
        onTapped: {
            if (!tile.future) {
                tile.tapped(tile.dayKey);
            }
        }
    }
}
