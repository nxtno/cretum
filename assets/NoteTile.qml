// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// One wish as a sticky note: yellow = open, green = struck out, red = bought. What to do is always written on it too.
Container {
    id: tile
    property int key: 0
    property string paper: "noteOpen"    // name of the colour
    property bool decide: false          // the waiting time is over
    property alias title: titleLabel.text
    property alias price: priceLabel.text
    property alias status: statusLabel.text
    signal tapped()

    layoutProperties: StackLayoutProperties { spaceQuota: 1 }
    leftMargin: ui.du(1.5)
    rightMargin: ui.du(1.5)
    opacity: key ? 1 : 0    // fills up the last row
    background: Color.create(Logic.color(paper, device.dark))
    layout: DockLayout {}

    Container {    // the sticky strip
        horizontalAlignment: HorizontalAlignment.Fill
        verticalAlignment: VerticalAlignment.Top
        preferredHeight: ui.du(1.5)
        background: Color.create(Logic.color(tile.paper + "Top", device.dark))
    }
    Container {
        horizontalAlignment: HorizontalAlignment.Fill
        verticalAlignment: VerticalAlignment.Top
        topPadding: ui.du(3)
        leftPadding: ui.du(2)
        rightPadding: ui.du(2)
        TextLabel {
            id: titleLabel
            multiline: true
            autoSize.maxLineCount: 2
            textStyle.fontSize: FontSize.Medium
            textStyle.fontWeight: FontWeight.W500
            bottomMargin: 0
        }
        TextLabel {
            id: priceLabel
            topMargin: ui.du(0.5)
            textStyle.fontSize: FontSize.Large
            textStyle.fontWeight: FontWeight.W300
        }
    }
    Container {
        horizontalAlignment: HorizontalAlignment.Fill
        verticalAlignment: VerticalAlignment.Bottom
        topPadding: ui.du(1)
        bottomPadding: ui.du(1)
        leftPadding: ui.du(2)
        rightPadding: ui.du(1)
        background: Color.create(Logic.color(tile.decide ? "warn" : tile.paper, device.dark))
        TextLabel {
            id: statusLabel
            textStyle.fontSize: FontSize.Small
            textStyle.fontWeight: tile.decide ? FontWeight.W500 : FontWeight.Normal
            textStyle.color: Color.create(Logic.color(tile.decide ? "page" : "", device.dark))
        }
    }

    gestureHandlers: TapHandler {
        onTapped: {
            if (tile.key) {
                tile.tapped();
            }
        }
    }
}
