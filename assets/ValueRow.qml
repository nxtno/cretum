// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// One line: title (and small detail) on the left, value on the right, optional bar below.
Container {
    id: row
    property int key: 0
    property alias title: titleLabel.text
    property alias value: valueLabel.text
    property string detail
    property string valueColor: Logic.color("", device.dark)
    property real ratio: -1
    signal tapped()
    signal held()                // long press

    horizontalAlignment: HorizontalAlignment.Fill
    topPadding: ui.du(1.5)

    Container {
        horizontalAlignment: HorizontalAlignment.Fill
        bottomPadding: ui.du(1.5)
        layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
        Container {
            verticalAlignment: VerticalAlignment.Center
            layoutProperties: StackLayoutProperties { spaceQuota: 1 }
            TextLabel { id: titleLabel; textStyle.fontSize: FontSize.Medium; bottomMargin: 0 }
            TextLabel {
                visible: row.detail != ""
                text: row.detail
                topMargin: 0
                multiline: true
                textStyle.fontSize: FontSize.Small
                textStyle.color: Color.create(Logic.color("muted", device.dark))
            }
        }
        TextLabel {
            id: valueLabel
            textStyle.fontSize: FontSize.Medium
            verticalAlignment: VerticalAlignment.Center
            textStyle.fontWeight: FontWeight.W500
            textStyle.color: Color.create(row.valueColor)
        }
    }
    ProgressIndicator {
        visible: row.ratio >= 0
        fromValue: 0
        toValue: 1
        value: Math.max(0, Math.min(1, row.ratio))
        horizontalAlignment: HorizontalAlignment.Fill
    }
    Divider { visible: row.ratio < 0; topMargin: 0; bottomMargin: 0 }

    gestureHandlers: [
        TapHandler {
            onTapped: {
                if (row.key) {
                    row.tapped();
                }
            }
        },
        LongPressHandler {
            onLongPressed: {
                if (row.key) {
                    row.held();
                }
            }
        }
    ]
}
