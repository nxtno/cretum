// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// One text of the scale in LineChart.qml.
Container {
    id: scalePart
    property alias text: label.text
    property bool centered: false

    layoutProperties: StackLayoutProperties { spaceQuota: 1 }
    leftMargin: 0
    rightMargin: 0
    TextLabel {
        id: label
        horizontalAlignment: scalePart.centered ? HorizontalAlignment.Center : (device.rtl ? HorizontalAlignment.Right : HorizontalAlignment.Left)
        textStyle.fontSize: FontSize.Small
        textStyle.color: Color.create(Logic.color("muted", device.dark))
    }
}
