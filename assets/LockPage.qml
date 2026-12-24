import bb.cascades 1.3
import "logic.js" as Logic

// Asks for the PIN, built like the SIM PIN page of BlackBerry 10: dark, red line for a wrong PIN,
// everything above the number pad. It keeps curious eyes away, the data itself is not encrypted.
Page {
    id: page
    property string message
    property string typed
    signal unlocked()

    function start() {
        message = "";
        typed = "";
        pin.text = "";
    }

    function focusPin() {
        pin.requestFocus();
    }

    // Opens as soon as the PIN is right, without OK.
    function attempt(text) {
        if (Logic.pinFits(text)) {
            start();
            unlocked();
            return true;
        }
        return false;
    }

    function confirm() {
        if (!attempt(typed)) {
            start();
            message = "Falsche PIN";
            focusPin();
        }
    }

    actionBarVisibility: ChromeVisibility.Hidden

    Container {
        horizontalAlignment: HorizontalAlignment.Fill
        verticalAlignment: VerticalAlignment.Fill
        background: Color.create("#1E1E1C")
        layout: DockLayout {}

        ImageView {   // full screen height, also while the number pad is open
            horizontalAlignment: HorizontalAlignment.Fill
            verticalAlignment: VerticalAlignment.Top
            preferredWidth: ui.du(120)
            preferredHeight: ui.du(120)
            scalingMethod: ScalingMethod.Fill
            imageSource: "asset:///images/lock_back.png"
        }

        Container {
            horizontalAlignment: HorizontalAlignment.Fill
            verticalAlignment: VerticalAlignment.Top
            topPadding: ui.du(36)
            leftPadding: ui.du(9)
            rightPadding: ui.du(9)

            Label {
                text: "Kakeibo entsperren"
                bottomMargin: ui.du(2)
                textStyle.fontSize: FontSize.XLarge
                textStyle.color: Color.create("#FFFFFF")
            }
            Container {   // keeps its place, so nothing jumps after a wrong PIN
                horizontalAlignment: HorizontalAlignment.Fill
                preferredHeight: ui.du(5)
                leftPadding: ui.du(1)
                opacity: page.message != "" ? 1 : 0
                background: Color.create(Logic.COLORS.alert)
                layout: DockLayout {}
                Label {
                    text: page.message
                    verticalAlignment: VerticalAlignment.Center
                    textStyle.fontSize: FontSize.Small
                    textStyle.fontWeight: FontWeight.W500
                    textStyle.color: Color.create("#FFFFFF")
                }
            }
            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                preferredHeight: ui.du(9)
                background: Color.create(1, 1, 1, 0.08)
                layout: DockLayout {}
                TextField {
                    id: pin
                    hintText: "PIN eingeben"
                    verticalAlignment: VerticalAlignment.Center
                    horizontalAlignment: HorizontalAlignment.Fill
                    backgroundVisible: false
                    inputMode: TextFieldInputMode.NumericPassword
                    textStyle.fontSize: FontSize.Large
                    textStyle.color: Color.create("#FFFFFF")
                    input {
                        submitKey: SubmitKey.Submit
                        onSubmitted: page.confirm()
                    }
                    onTextChanging: {
                        page.typed = text;
                        if (text != "") {
                            page.message = "";
                            page.attempt(text);
                        }
                    }
                }
            }
            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                topMargin: ui.du(4)
                layout: StackLayout { orientation: LayoutOrientation.LeftToRight }
                LockButton {
                    text: "Abbrechen"
                    raised: true
                    rightMargin: ui.du(1.5)
                    onClicked: Application.minimize()
                }
                LockButton {
                    text: "OK"
                    active: page.typed.length >= 4
                    onClicked: page.confirm()
                }
            }
        }
    }
}
