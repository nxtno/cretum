import bb.cascades 1.3
import "logic.js" as Logic

// Colour and its meaning, below a chart.
Container {
    property string color
    property bool line: false
    property alias text: label.text

    rightMargin: ui.du(3)
    layout: StackLayout { orientation: LayoutOrientation.LeftToRight }

    Container {
        verticalAlignment: VerticalAlignment.Center
        rightMargin: ui.du(1)
        preferredWidth: ui.du(2)
        preferredHeight: line ? 4 : ui.du(2)
        background: Color.create(color)
    }
    Label {
        id: label
        verticalAlignment: VerticalAlignment.Center
        textStyle.fontSize: FontSize.Small
        textStyle.color: Color.create(Logic.color("muted", device.dark))
    }
}
