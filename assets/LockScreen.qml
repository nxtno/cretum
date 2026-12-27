// Cretum for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// Asks for the PIN. It keeps curious eyes away, the data itself is not encrypted.
// A dialog instead of a sheet: it covers the numbers at once and fades away softly.
Dialog {
    id: lockScreen
    property alias message: hint.text
    property alias body: back
    property string entered        // the digits so far
    property bool seen: false      // the eye was tapped, digits instead of dots
    property bool padOpen: false   // keys on the display: a swipe up opens them, down closes them
    property bool swiped: false
    property real startY: 0
    property bool leaving: false
    property bool closable: false   // in a card there is nothing else to go back with
    signal unlocked()
    signal left()

    function show() {
        fade.stop();
        leaving = false;
        back.opacity = 1;
        padOpen = false;
        clear();
        open();
    }

    function clear() {
        message = "";
        entered = "";
        seen = false;
    }

    // There is no TextField: it only takes keys while the keys on the display are open, or after a tap.
    // The page itself has the focus and reads the keyboard at any time.
    function focusPin() {
        back.requestFocus();
    }

    // key: a digit, "back" or "enter"
    function type(key) {
        if (leaving || key == "") {
            return;
        }
        if (key == "back") {
            entered = entered.substring(0, entered.length - 1);
        } else if (key == "enter") {
            if (entered != "" && !attempt(entered)) {
                entered = "";
                message = Logic.text("Falsche PIN.", device.lang);
            }
        } else if (entered.length < 8) {
            message = "";
            entered += key;
            attempt(entered);
        }
    }

    function follow(type, y) {
        if (type == TouchType.Down) {
            startY = y;
            swiped = false;
        } else if (type == TouchType.Move && !swiped && Math.abs(y - startY) > ui.du(8)) {
            swiped = true;
            padOpen = y < startY;
        }
    }

    // Opens as soon as the PIN is right, without Enter.
    function attempt(text) {
        if (leaving || !Logic.pinFits(text)) {
            return false;
        }
        clear();
        leaving = true;
        unlocked();
        fade.play();
        return true;
    }

    onOpened: focusPin()

    Container {
        id: back
        horizontalAlignment: HorizontalAlignment.Fill
        verticalAlignment: VerticalAlignment.Fill
        background: Color.create(Logic.color("page", device.dark))
        focusPolicy: FocusPolicy.KeyAndTouch
        focusAutoShow: FocusAutoShow.None
        layout: DockLayout {}
        onTouch: lockScreen.follow(event.touchType, event.windowY)
        keyListeners: [
            KeyListener {
                onKeyPressed: lockScreen.type(Logic.pinKey(event.key))
            }
        ]
        attachedObjects: [
            ImplicitAnimationController {
                propertyName: "opacity"
                enabled: false       // it must cover the numbers at once
            },
            FadeTransition {
                id: fade
                target: back
                toOpacity: 0
                duration: 300
                onEnded: {
                    if (lockScreen.leaving) {
                        lockScreen.close();
                    }
                }
            }
        ]

        Container {
            horizontalAlignment: HorizontalAlignment.Fill
            topPadding: ui.du(lockScreen.padOpen ? 18 : 24)
            leftPadding: ui.du(25)
            rightPadding: ui.du(25)

            TextLabel {
                horizontalAlignment: HorizontalAlignment.Center
                text: "Cretum"
                textStyle.fontSize: FontSize.XLarge
                textStyle.color: Color.create(Logic.color("", device.dark))
            }
            Container {
                topMargin: ui.du(4)
                horizontalAlignment: HorizontalAlignment.Fill
                minHeight: ui.du(9)
                leftPadding: ui.du(2)
                rightPadding: ui.du(1)
                background: Color.create(Logic.color("tile", device.dark))
                layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }

                Container {
                    layoutProperties: StackLayoutProperties { spaceQuota: 1 }
                    verticalAlignment: VerticalAlignment.Fill
                    layout: DockLayout {}
                    gestureHandlers: TapHandler { onTapped: lockScreen.padOpen = true }

                    TextLabel {
                        verticalAlignment: VerticalAlignment.Center
                        visible: lockScreen.entered == ""
                        text: Logic.text("PIN eingeben", device.lang)
                        textStyle.fontSize: FontSize.Large
                        textStyle.color: Color.create(Logic.color("muted", device.dark))
                    }
                    TextLabel {
                        id: pin
                        verticalAlignment: VerticalAlignment.Center
                        visible: text != ""
                        text: Logic.pinShown(lockScreen.entered, lockScreen.seen)
                        textStyle.fontSize: FontSize.XLarge
                        textStyle.color: Color.create(Logic.color("", device.dark))
                    }
                }
                Container {
                    verticalAlignment: VerticalAlignment.Center
                    preferredWidth: ui.du(9)
                    preferredHeight: ui.du(9)
                    layout: DockLayout {}
                    opacity: lockScreen.seen ? 1 : 0.5
                    ImageView {
                        horizontalAlignment: HorizontalAlignment.Center
                        verticalAlignment: VerticalAlignment.Center
                        preferredWidth: ui.du(5)
                        preferredHeight: ui.du(5)
                        scalingMethod: ScalingMethod.AspectFit
                        imageSource: device.dark ? "asset:///images/lock_eye_dark.png" : "asset:///images/lock_eye.png"
                    }
                    gestureHandlers: TapHandler { onTapped: lockScreen.seen = !lockScreen.seen }
                }
            }
            TextLabel {
                id: hint
                horizontalAlignment: HorizontalAlignment.Center
                textStyle.fontSize: FontSize.Medium
                textStyle.color: Color.create(Logic.color("bad", device.dark))
            }
            FlatButton {
                visible: lockScreen.closable
                topMargin: ui.du(2)
                text: Logic.text("Schließen", device.lang)
                onClicked: lockScreen.left()
            }
        }
        TextLabel {
            horizontalAlignment: HorizontalAlignment.Center
            verticalAlignment: VerticalAlignment.Bottom
            bottomMargin: ui.du(3)
            visible: !lockScreen.padOpen
            text: Logic.text("Hochwischen zeigt die Tasten", device.lang)
            textStyle.fontSize: FontSize.Small
            textStyle.color: Color.create(Logic.color("muted", device.dark))
        }
        PinPad {
            verticalAlignment: VerticalAlignment.Bottom
            visible: lockScreen.padOpen
            onTyped: {
                if (!lockScreen.swiped) {
                    lockScreen.type(key);
                }
            }
        }
    }
}
