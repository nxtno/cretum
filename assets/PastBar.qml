// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// Shown above the overview of a past day: which day it is, and the way back to today.
Container {
    id: bar
    property alias text: label.text
    signal back()

    horizontalAlignment: HorizontalAlignment.Fill
    topPadding: ui.du(1)
    bottomPadding: ui.du(1)
    leftPadding: ui.du(2)
    rightPadding: ui.du(2)
    background: Color.create(Logic.color("selected", device.dark))
    layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }

    TextLabel {
        id: label
        verticalAlignment: VerticalAlignment.Center
        layoutProperties: StackLayoutProperties { spaceQuota: 1 }
        textStyle.fontSize: FontSize.Medium
        textStyle.fontWeight: FontWeight.W500
        textStyle.color: Color.create(Logic.color("onSelected", device.dark))
    }
    Container {
        verticalAlignment: VerticalAlignment.Center
        leftPadding: ui.du(2)
        rightPadding: ui.du(2)
        preferredHeight: ui.du(7)
        background: Color.create(Logic.color("button", device.dark))
        layout: DockLayout {}
        Label {
            verticalAlignment: VerticalAlignment.Center
            text: Logic.text("Zurück zu heute", device.lang)
            textStyle.fontSize: FontSize.Medium
            textStyle.fontWeight: FontWeight.W500
            textStyle.color: Color.create("#FFFFFF")
        }
    }

    gestureHandlers: TapHandler { onTapped: bar.back() }
}
