// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// Large amount with its name below, for Cover.qml.
Container {
    property alias title: titleLabel.text
    property alias value: valueLabel.text

    horizontalAlignment: HorizontalAlignment.Fill
    topMargin: ui.du(1.5)

    TextLabel {
        id: valueLabel
        bottomMargin: 0
        textStyle.fontSize: FontSize.PointValue
        textStyle.fontSizeValue: 7
        textStyle.color: Color.create(Logic.color("", device.dark))
    }
    TextLabel {
        id: titleLabel
        topMargin: 0
        textStyle.fontSize: FontSize.PointValue
        textStyle.fontSizeValue: 4.5
        textStyle.color: Color.create(Logic.color("muted", device.dark))
    }
}
