// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// Colour and its meaning, below a chart.
Container {
    property string color
    property bool line: false
    property alias text: label.text

    rightMargin: device.rtl ? 0 : ui.du(3)
    leftMargin: device.rtl ? ui.du(3) : 0
    layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }

    Container {
        verticalAlignment: VerticalAlignment.Center
        rightMargin: device.rtl ? 0 : ui.du(1)
        leftMargin: device.rtl ? ui.du(1) : 0
        preferredWidth: ui.du(2)
        preferredHeight: line ? 4 : ui.du(2)
        background: Color.create(color)
    }
    TextLabel {
        id: label
        verticalAlignment: VerticalAlignment.Center
        textStyle.fontSize: FontSize.Small
        textStyle.color: Color.create(Logic.color("muted", device.dark))
    }
}
