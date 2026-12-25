// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// Heading with clear space above it, starts at the same left edge as the rows below.
Container {
    property alias title: label.text

    horizontalAlignment: HorizontalAlignment.Fill
    topPadding: ui.du(5)
    bottomPadding: ui.du(1)

    TextLabel {
        id: label
        textStyle.fontSize: FontSize.Medium
        multiline: true
        textStyle.color: Color.create(Logic.color("ok", device.dark))
        textStyle.fontWeight: FontWeight.W500
    }
}
