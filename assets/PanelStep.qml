// Cretum for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3

// One line in DatePanel.qml with an arrow on both sides: the year or the month
Container {
    id: line
    property alias text: label.text
    property alias later: next.active
    signal turned(int step)

    horizontalAlignment: HorizontalAlignment.Fill
    layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
    PanelLabel {
        text: device.rtl ? ">" : "<"
        preferredWidth: ui.du(14)
        onTapped: line.turned(-1)
    }
    TextLabel {
        id: label
        verticalAlignment: VerticalAlignment.Center
        layoutProperties: StackLayoutProperties { spaceQuota: 1 }
        textStyle.textAlign: TextAlign.Center
        textStyle.fontSize: FontSize.Large
        textStyle.fontWeight: FontWeight.W500
        textStyle.color: Color.create("#FFFFFF")
    }
    PanelLabel {
        id: next
        text: device.rtl ? "<" : ">"
        preferredWidth: ui.du(14)
        onTapped: line.turned(1)
    }
}
