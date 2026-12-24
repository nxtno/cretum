import bb.cascades 1.3
import "logic.js" as Logic

// Name on the left, amount on the right, for Cover.qml.
Container {
    property alias title: titleLabel.text
    property alias value: valueLabel.text

    horizontalAlignment: HorizontalAlignment.Fill
    layout: StackLayout { orientation: LayoutOrientation.LeftToRight }

    Label {
        id: titleLabel
        layoutProperties: StackLayoutProperties { spaceQuota: 1 }
        textStyle.fontSize: FontSize.PointValue
        textStyle.fontSizeValue: 5
        textStyle.color: Color.create(Logic.COLORS.muted)
    }
    Label {
        id: valueLabel
        textStyle.fontSize: FontSize.PointValue
        textStyle.fontSizeValue: 5
        textStyle.fontWeight: FontWeight.W500
        textStyle.color: Color.create(Logic.COLORS[""])
    }
}
