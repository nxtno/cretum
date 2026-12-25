// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3

// Text on the left, switch on the right.
Container {
    property alias text: label.text
    property alias checked: toggle.checked

    horizontalAlignment: HorizontalAlignment.Fill
    topMargin: ui.du(2)
    layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }

    TextLabel {
        id: label
        multiline: true
        verticalAlignment: VerticalAlignment.Center
        layoutProperties: StackLayoutProperties { spaceQuota: 1 }
        textStyle.fontSize: FontSize.Medium
    }
    ToggleButton {
        id: toggle
        verticalAlignment: VerticalAlignment.Center
    }
}
