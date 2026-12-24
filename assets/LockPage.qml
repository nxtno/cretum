import bb.cascades 1.3
import "logic.js" as Logic

// Asks for the PIN. It keeps curious eyes away, the data itself is not encrypted.
Page {
    id: page
    property alias message: hint.text
    signal unlocked()

    function start() {
        message = "";
        pin.text = "";
    }

    function focusPin() {
        pin.requestFocus();
    }

    // Opens as soon as the PIN is right, without Enter.
    function attempt(text) {
        if (Logic.pinFits(text)) {
            start();
            unlocked();
            return true;
        }
        return false;
    }

    actionBarVisibility: ChromeVisibility.Hidden

    Container {
        horizontalAlignment: HorizontalAlignment.Fill
        topPadding: ui.du(14)
        leftPadding: ui.du(25)
        rightPadding: ui.du(25)

        ImageView {
            horizontalAlignment: HorizontalAlignment.Center
            preferredWidth: ui.du(14)
            preferredHeight: ui.du(14)
            scalingMethod: ScalingMethod.AspectFit
            imageSource: "asset:///images/bar_lock.png"
        }
        Label {
            horizontalAlignment: HorizontalAlignment.Center
            topMargin: ui.du(3)
            text: "Kakeibo"
            textStyle.fontSize: FontSize.XLarge
        }
        TextField {
            id: pin
            topMargin: ui.du(4)
            hintText: "PIN eingeben"
            inputMode: TextFieldInputMode.NumericPassword
            textStyle.fontSize: FontSize.XLarge
            input {
                submitKey: SubmitKey.Done
                onSubmitted: {
                    if (!page.attempt(pin.text)) {
                        pin.text = "";
                        page.message = "Falsche PIN.";
                        pin.requestFocus();
                    }
                }
            }
            onTextChanging: {
                if (text != "") {
                    page.message = "";
                    page.attempt(text);
                }
            }
        }
        Label {
            id: hint
            horizontalAlignment: HorizontalAlignment.Center
            textStyle.fontSize: FontSize.Medium
            textStyle.color: Color.create(Logic.COLORS.bad)
        }
    }
}
