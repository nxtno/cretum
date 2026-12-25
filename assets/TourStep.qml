// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// One explanation in TourPage.qml: a sign on the side, a short title and one or two sentences.
Container {
    id: step
    property string sign            // "image:menu" = images/bar_menu.png, otherwise the text itself
    property bool drawn: sign.indexOf("image:") == 0
    property alias title: titleLabel.text
    property alias detail: detailLabel.text

    horizontalAlignment: HorizontalAlignment.Fill
    topPadding: ui.du(1.5)
    bottomPadding: ui.du(1.5)
    layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }

    Container {
        preferredWidth: ui.du(9)
        preferredHeight: ui.du(9)
        verticalAlignment: VerticalAlignment.Center
        background: Color.create(Logic.color("tile", device.dark))
        layout: DockLayout {}
        ImageView {
            visible: step.drawn
            horizontalAlignment: HorizontalAlignment.Center
            verticalAlignment: VerticalAlignment.Center
            preferredWidth: ui.du(6)
            preferredHeight: ui.du(6)
            scalingMethod: ScalingMethod.AspectFit
            imageSource: step.drawn ? "asset:///images/bar_" + step.sign.substr(6) + (device.dark && step.sign != "image:add" ? "_dark.png" : ".png") : ""
        }
        Label {
            visible: !step.drawn
            text: step.drawn ? "" : step.sign
            horizontalAlignment: HorizontalAlignment.Center
            verticalAlignment: VerticalAlignment.Center
            textStyle.fontSize: FontSize.Large
            textStyle.fontWeight: FontWeight.W500
            textStyle.color: Color.create(Logic.color("ok", device.dark))
        }
    }
    Container {
        verticalAlignment: VerticalAlignment.Center
        layoutProperties: StackLayoutProperties { spaceQuota: 1 }
        leftPadding: device.rtl ? 0 : ui.du(2)
        rightPadding: device.rtl ? ui.du(2) : 0
        TextLabel {
            id: titleLabel
            visible: text != ""
            bottomMargin: 0
            textStyle.fontSize: FontSize.Large
            textStyle.fontWeight: FontWeight.W500
        }
        TextLabel {
            id: detailLabel
            topMargin: 0
            multiline: true
            textStyle.fontSize: FontSize.Medium
        }
    }
}
