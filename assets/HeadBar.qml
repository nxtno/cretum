import bb.cascades 1.3
import "logic.js" as Logic

// Title bar of the overview: page on the left, resolution in the middle, week number in the corner.
// Its green line shows how much of the month is over, which the line of the system title bar cannot do.
Container {
    id: head
    property string vorsatz
    property alias week: weekLabel.text
    property real progress: 0    // 0 to 1

    horizontalAlignment: HorizontalAlignment.Fill
    verticalAlignment: VerticalAlignment.Top
    preferredHeight: ui.du(11)
    background: Color.create(Logic.color("bar", device.dark))
    layout: DockLayout {}

    Container {
        horizontalAlignment: HorizontalAlignment.Fill
        verticalAlignment: VerticalAlignment.Fill
        leftPadding: ui.du(2)
        rightPadding: ui.du(2)
        layout: DockLayout {}
        TextLabel {
            text: Logic.text("Übersicht", device.lang)
            verticalAlignment: VerticalAlignment.Center
            textStyle.fontSize: FontSize.XLarge
        }
        Container {   // same space on both sides, so the text is in the middle of the screen
            horizontalAlignment: HorizontalAlignment.Fill
            verticalAlignment: VerticalAlignment.Center
            leftPadding: ui.du(20)
            rightPadding: ui.du(20)
            TextLabel {
                visible: head.vorsatz != ""
                text: Logic.text("Vorsatz: {0}", device.lang).replace("{0}", head.vorsatz)
                horizontalAlignment: HorizontalAlignment.Center
                textStyle.fontSize: FontSize.Small
                textStyle.color: Color.create(Logic.color("muted", device.dark))
            }
        }
        TextLabel {
            id: weekLabel
            horizontalAlignment: device.rtl ? HorizontalAlignment.Left : HorizontalAlignment.Right
            verticalAlignment: VerticalAlignment.Center
            textStyle.fontSize: FontSize.Small
            textStyle.color: Color.create(Logic.color("muted", device.dark))
        }
    }
    Container {   // the whole month
        horizontalAlignment: HorizontalAlignment.Fill
        verticalAlignment: VerticalAlignment.Bottom
        preferredHeight: ui.du(0.6)
        background: Color.create(Logic.color("line", device.dark))
    }
    Container {   // the part that is over
        horizontalAlignment: device.rtl ? HorizontalAlignment.Right : HorizontalAlignment.Left
        verticalAlignment: VerticalAlignment.Bottom
        preferredHeight: ui.du(0.6)
        preferredWidth: ui.du(120) * head.progress
        background: Color.create(Logic.color("green", device.dark))
    }
}
