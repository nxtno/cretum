// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3

// Icon in a corner of BottomBar.qml. The target is wider than the icon, for the thumb.
Container {
    id: icon
    property alias image: view.imageSource
    signal tapped()

    verticalAlignment: VerticalAlignment.Bottom
    preferredWidth: ui.du(16)
    preferredHeight: ui.du(12)
    leftPadding: ui.du(2)
    rightPadding: ui.du(2)
    layout: DockLayout {}

    ImageView {
        id: view
        horizontalAlignment: icon.horizontalAlignment
        verticalAlignment: VerticalAlignment.Center
        preferredWidth: ui.du(6.75)
        preferredHeight: ui.du(6.75)
        scalingMethod: ScalingMethod.AspectFit
    }
    onTouch: {
        if (event.touchType == TouchType.Down) {
            opacity = 0.5;
        } else if (event.touchType != TouchType.Move) {
            opacity = 1;
        }
    }
    gestureHandlers: TapHandler { onTapped: icon.tapped() }
}
