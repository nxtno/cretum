import bb.cascades 1.3

// One line: title (and small detail) on the left, value on the right.
Container {
    id: row
    property int bookingId: 0
    property alias title: titleLabel.text
    property alias value: valueLabel.text
    property string detail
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
                textStyle.base: SystemDefaults.TextStyles.SmallText
                textStyle.color: Color.create("#6B6B6B")
            }
        }
        Label {
            id: valueLabel
            verticalAlignment: VerticalAlignment.Center
            textStyle.fontWeight: FontWeight.Bold
        }
    }
    Divider { topMargin: 0; bottomMargin: 0 }

    gestureHandlers: TapHandler { onTapped: row.tapped() }
}
