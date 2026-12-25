// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3

// Icon with a label beside it, an action in BookingPanel.qml
Container {
    id: entry
    property alias image: view.imageSource
    property alias text: label.text
    signal tapped()

    preferredHeight: ui.du(12)
    leftPadding: ui.du(1.5)
    rightPadding: ui.du(1.5)
    layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }

    ImageView {
        id: view
        verticalAlignment: VerticalAlignment.Center
        preferredWidth: ui.du(6.75)
        preferredHeight: ui.du(6.75)
        scalingMethod: ScalingMethod.AspectFit
    }
    Label {
        id: label
        verticalAlignment: VerticalAlignment.Center
        leftMargin: ui.du(1.5)
        rightMargin: ui.du(1.5)
        textStyle.fontSize: FontSize.Medium
        textStyle.color: Color.create("#FFFFFF")
    }
    onTouch: {
        if (event.touchType == TouchType.Down) {
            opacity = 0.5;
        } else if (event.touchType != TouchType.Move) {
            opacity = 1;
        }
    }
    gestureHandlers: TapHandler { onTapped: entry.tapped() }
}
