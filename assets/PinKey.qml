// Cretum for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3

// One key of PinPad.qml: the digit, and beside it the letter of the keyboard that types the same digit
Container {
    id: key
    property alias text: digit.text
    property alias letter: small.text
    property alias image: picture.imageSource
    property bool drawn: false   // a picture instead of a digit
    signal tapped()

    layoutProperties: StackLayoutProperties { spaceQuota: 1 }
    leftMargin: 0
    rightMargin: 0
    preferredHeight: ui.du(11)
    layout: DockLayout {}
    background: Color.create("#000000")

    Label {
        id: digit
        horizontalAlignment: HorizontalAlignment.Center
        verticalAlignment: VerticalAlignment.Center
        textStyle.fontSize: FontSize.XLarge
        textStyle.color: Color.create("#FFFFFF")
    }
    ImageView {
        id: picture
        visible: key.drawn
        horizontalAlignment: HorizontalAlignment.Center
        verticalAlignment: VerticalAlignment.Center
        preferredWidth: ui.du(6)
        preferredHeight: ui.du(6)
        scalingMethod: ScalingMethod.AspectFit
    }
    Container {
        horizontalAlignment: HorizontalAlignment.Right
        verticalAlignment: VerticalAlignment.Top
        rightPadding: ui.du(2)
        topPadding: ui.du(0.5)
        Label {
            id: small
            textStyle.fontSize: FontSize.Small
            textStyle.color: Color.create("#9A9A9A")
        }
    }
    onTouch: {
        if (event.touchType == TouchType.Down) {
            opacity = 0.5;
        } else if (event.touchType != TouchType.Move) {
            opacity = 1;
        }
    }
    gestureHandlers: TapHandler { onTapped: key.tapped() }
}
