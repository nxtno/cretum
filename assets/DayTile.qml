import bb.cascades 1.3
import "logic.js" as Logic

// One day of the week as in the BlackBerry calendar: name on top, date and what was spent in the cell below.
// A tap books on that day.
Container {
    id: tile
    property int dayKey: 0
    property alias name: nameLabel.text
    property alias day: dayLabel.text
    property alias amount: amountLabel.text
    property bool today: false
    property bool future: false
    property bool first: false     // no line at the left edge of the strip
    property bool chosen: false    // picked with "Gehe zu Datum"
    property string textColor: today ? "#FFFFFF" : (future ? "#9A9A96" : Logic.COLORS[""])
    signal tapped(int key)

    layoutProperties: StackLayoutProperties { spaceQuota: 1 }

    Label {
        id: nameLabel
        horizontalAlignment: HorizontalAlignment.Center
        textStyle.fontSize: FontSize.Small
        textStyle.fontWeight: FontWeight.W500
        textStyle.color: Color.create(tile.today ? Logic.COLORS.ok : (tile.future ? "#9A9A96" : Logic.COLORS[""]))
    }
    Container {
        horizontalAlignment: HorizontalAlignment.Fill
        topMargin: ui.du(0.5)
        minHeight: ui.du(Logic.tile(11))
        background: Color.create(tile.today ? Logic.COLORS.green : (tile.chosen ? Logic.COLORS.selected : Logic.COLORS.tile))
        layout: DockLayout {}

        Container {   // thin line between the days
            horizontalAlignment: HorizontalAlignment.Left
            verticalAlignment: VerticalAlignment.Center
            preferredWidth: 2
            preferredHeight: ui.du(6)
            visible: !tile.today && !tile.first
            background: Color.create(Logic.COLORS.track)
        }
        Container {
            horizontalAlignment: HorizontalAlignment.Center
            verticalAlignment: VerticalAlignment.Center
            Label {
                id: dayLabel
                horizontalAlignment: HorizontalAlignment.Center
                bottomMargin: 0
                textStyle.fontSize: FontSize.Large
                textStyle.fontWeight: FontWeight.W300
                textStyle.color: Color.create(tile.textColor)
            }
            Label {
                id: amountLabel
                horizontalAlignment: HorizontalAlignment.Center
                topMargin: 0
                textStyle.fontSize: FontSize.Small
                textStyle.color: Color.create(tile.textColor)
            }
        }
    }

    gestureHandlers: TapHandler {
        onTapped: {
            if (!tile.future) {
                tile.tapped(tile.dayKey);
            }
        }
    }
}
