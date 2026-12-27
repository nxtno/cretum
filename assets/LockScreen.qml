// Cretum for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// Asks for the PIN. It keeps curious eyes away, the data itself is not encrypted.
// A dialog instead of a sheet: it covers the numbers at once and fades away softly.
Dialog {
    id: lockScreen
    property alias message: hint.text
    property bool leaving: false
    property bool closable: false   // in a card there is nothing else to go back with
    signal unlocked()
    signal left()

    function show() {
        fade.stop();
        leaving = false;
        back.opacity = 1;
        clear();
        open();
    }

    function clear() {
        message = "";
        pin.text = "";
    }

    function focusPin() {
        pin.requestFocus();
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
            topPadding: ui.du(24)
            leftPadding: ui.du(25)
            rightPadding: ui.du(25)

            TextLabel {
                horizontalAlignment: HorizontalAlignment.Center
                text: "Cretum"
                textStyle.fontSize: FontSize.XLarge
                textStyle.color: Color.create(Logic.color("", device.dark))
            }
            TextField {
                id: pin
                topMargin: ui.du(4)
                hintText: Logic.text("PIN eingeben", device.lang)
                inputMode: TextFieldInputMode.NumericPassword
                textStyle.fontSize: FontSize.XLarge
                input {
                    submitKey: SubmitKey.Done
                    onSubmitted: {
                        if (!lockScreen.leaving && !lockScreen.attempt(pin.text)) {
                            pin.text = "";
                            lockScreen.message = Logic.text("Falsche PIN.", device.lang);
                            pin.requestFocus();
                        }
                    }
                }
                onTextChanging: {
                    if (text != "") {
                        lockScreen.message = "";
                        lockScreen.attempt(text);
                    }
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
    }
}
