import bb.cascades 1.3
import "logic.js" as Logic

// Sets or changes the PIN. It is typed twice, because a typing error would lock the owner out.
Page {
    id: page
    property string first
    property string second
    property alias message: hint.text
    signal cancelled()
    signal changed()

    function start() {
        first = "";
        second = "";
        pin.text = "";
        again.text = "";
        message = "";
    }

    function focusPin() {
        pin.requestFocus();
    }

    function save() {
        var error = Logic.setPin(first, second);
        if (error) {
            message = error;
        } else {
            changed();
        }
    }

    titleBar: TitleBar {
        title: "PIN festlegen"
        dismissAction: ActionItem {
            title: "Abbrechen"
            onTriggered: page.cancelled()
        }
        acceptAction: ActionItem {
            title: "Speichern"
            onTriggered: page.save()
        }
    }

    Container {
        horizontalAlignment: HorizontalAlignment.Fill
        topPadding: ui.du(3)
        leftPadding: ui.du(3)
        rightPadding: ui.du(3)

        TextField {
            id: pin
            hintText: "Neue PIN, 4 bis 8 Ziffern"
            inputMode: TextFieldInputMode.NumericPassword
            textStyle.fontSize: FontSize.XLarge
            input {
                submitKey: SubmitKey.Next
                onSubmitted: again.requestFocus()
            }
            onTextChanging: page.first = text
        }
        TextField {
            id: again
            topMargin: ui.du(3)
            hintText: "PIN wiederholen"
            inputMode: TextFieldInputMode.NumericPassword
            textStyle.fontSize: FontSize.XLarge
            input {
                submitKey: SubmitKey.Done
                onSubmitted: page.save()
            }
            onTextChanging: page.second = text
        }
        Label {
            id: hint
            visible: text != ""
            multiline: true
            textStyle.fontSize: FontSize.Large
            textStyle.color: Color.create(Logic.color("bad", device.dark))
        }
        Label {
            topMargin: ui.du(3)
            multiline: true
            textStyle.fontSize: FontSize.Medium
            textStyle.color: Color.create(Logic.color("muted", device.dark))
            text: "Merke dir die PIN gut, die App kann sie nicht zurücksetzen. Sie schützt vor neugierigen Blicken, die Daten selbst werden nicht verschlüsselt."
        }
    }
}
