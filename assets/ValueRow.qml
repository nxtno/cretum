import bb.cascades 1.3

// One line: title (and small detail) on the left, value on the right, optional bar below.
Container {
    id: row
    property int key: 0
    property alias title: titleLabel.text
    property alias value: valueLabel.text
    property string detail
    property string valueColor: "#262626"
    property real ratio: -1
    signal tapped()

    horizontalAlignment: HorizontalAlignment.Fill
    topPadding: ui.du(1.5)

    Container {
        horizontalAlignment: HorizontalAlignment.Fill
        bottomPadding: ui.du(1.5)
        layout: StackLayout { orientation: LayoutOrientation.LeftToRight }
        Container {
            layoutProperties: StackLayoutProperties { spaceQuota: 1 }
            Label { id: titleLabel; bottomMargin: 0 }
            Label {
                visible: row.detail != ""
                text: row.detail
                topMargin: 0
                multiline: true
                textStyle.base: SystemDefaults.TextStyles.SmallText
                textStyle.color: Color.create("#6B6B6B")
            }
        }
        Label {
            id: valueLabel
            verticalAlignment: VerticalAlignment.Center
            textStyle.fontWeight: FontWeight.Bold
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
    Divider { topMargin: 0; bottomMargin: 0 }

    gestureHandlers: TapHandler {
        onTapped: {
            if (row.key) {
                row.tapped();
            }
        }
    }
}
