// Cretum for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3

// One amount in SetupPage.qml: the name on the side, the field beside it.
Container {
    id: row
    property alias title: label.text
    property string typed
    signal changed()
    signal submitted()

    function focusAmount() {
        field.requestFocus();
    }

    function setAmount(text) {
        field.text = text;
        typed = text;
    }

    horizontalAlignment: HorizontalAlignment.Fill
    topPadding: ui.du(0.5)
    bottomPadding: ui.du(0.5)
    layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }

    Container {
        verticalAlignment: VerticalAlignment.Center
        layoutProperties: StackLayoutProperties { spaceQuota: 1 }
        TextLabel {
            id: label
            textStyle.fontSize: FontSize.Large
        }
    }
    Container {
        verticalAlignment: VerticalAlignment.Center
        preferredWidth: ui.du(36)
        TextField {
            id: field
            textStyle.textAlign: device.rtl ? TextAlign.Left : TextAlign.Right
            hintText: "0"
            inputMode: TextFieldInputMode.NumbersAndPunctuation
            textStyle.fontSize: FontSize.Large
            input {
                submitKey: SubmitKey.Next
                onSubmitted: row.submitted()
            }
            onTextChanging: {
                row.typed = text;
                row.changed();
            }
        }
    }
}
