// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// The segments of a page, with SegmentPart.qml as children. Used instead of the SegmentedControl of the system on all
// pages beside which there are others: on a Passport the swipes got stuck on every page with that control.
Container {
    id: bar
    property int selectedIndex: 0

    horizontalAlignment: HorizontalAlignment.Fill
    minHeight: ui.du(7.7)
    background: Color.create(Logic.color("tile", device.dark))
    layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
}
