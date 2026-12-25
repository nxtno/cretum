// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// Lower than SectionTitle, so that the whole filter fits on one page.
TextLabel {
    topMargin: ui.du(2.5)
    bottomMargin: ui.du(0.5)
    textStyle.fontSize: FontSize.Medium
    textStyle.fontWeight: FontWeight.W500
    textStyle.color: Color.create(Logic.color("ok", device.dark))
}
