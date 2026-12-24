import bb.cascades 1.3
import "logic.js" as Logic

// New Pocket, or the shares of an existing one. Alltag gives or takes the difference, so the sum stays the same.
Page {
    id: page
    property string pocket          // "" = new
    property string nameText
    property string shareText
    property string extraText
    property string result          // name after saving, "" when deleted
    property bool own: true         // the six standard Pockets keep their name
    property alias message: hint.text
    signal cancelled()
    signal changed()

    function start(name) {
        var p = Logic.pocketForm(name);
        pocket = name;
        own = p.own;
        nameText = name;
        shareText = p.share;
        extraText = p.extra;
        nameField.text = name;
        share.text = shareText;
        extra.text = extraText;
        message = "";
        update();
    }

    function focusName() {
        if (pocket == "") {
            nameField.requestFocus();
        }
    }

    function update() {
        var lines = Logic.shareLines(pocket, shareText, extraText);
        netLine.text = lines[0].text;
        netLine.textStyle.color = Color.create(lines[0].color);
        extraLine.text = lines[1].text;
        extraLine.textStyle.color = Color.create(lines[1].color);
    }

    function save() {
        finish(Logic.savePocket(pocket, nameText, shareText, extraText), Logic.trimmed(nameText));
    }

    function finish(error, name) {
        if (error) {
            message = error;
        } else {
            result = name;
            changed();
        }
    }

    titleBar: TitleBar {
        title: page.pocket == "" ? Logic.text("Neues Pocket", device.lang) : Logic.text(page.pocket, device.lang)
        dismissAction: ActionItem {
            title: Logic.text("Abbrechen", device.lang)
            onTriggered: page.cancelled()
        }
        acceptAction: ActionItem {
            title: Logic.text("Speichern", device.lang)
            onTriggered: page.save()
        }
    }

    ScrollView {
        Container {
            horizontalAlignment: HorizontalAlignment.Fill
            leftPadding: ui.du(3)
            rightPadding: ui.du(3)
            topPadding: ui.du(2)
            bottomPadding: ui.du(3)

            TextLabel {
                id: hint
                textStyle.fontSize: FontSize.Large
                visible: text != ""
                multiline: true
                textStyle.color: Color.create(Logic.color("bad", device.dark))
            }
            TextField {
                textStyle.textAlign: device.rtl ? TextAlign.Right : TextAlign.Left
                id: nameField
                visible: page.own
                hintText: Logic.text("Name, z. B. Werkstatt", device.lang)
                maximumLength: 18
                textStyle.fontSize: FontSize.Large
                input {
                    submitKey: SubmitKey.Next
                    onSubmitted: share.requestFocus()
                }
                onTextChanging: page.nameText = text
            }
            SectionTitle { title: Logic.text("Prozent vom Netto", device.lang) }
            TextField {
                textStyle.textAlign: device.rtl ? TextAlign.Right : TextAlign.Left
                id: share
                hintText: Logic.text("z. B. 5", device.lang)
                inputMode: TextFieldInputMode.NumbersAndPunctuation
                textStyle.fontSize: FontSize.Large
                input {
                    submitKey: SubmitKey.Next
                    onSubmitted: extra.requestFocus()
                }
                onTextChanging: {
                    page.shareText = text;
                    page.update();
                }
            }
            SectionTitle { title: Logic.text("Prozent der Extras (Bonus, Verkauf)", device.lang) }
            TextField {
                textStyle.textAlign: device.rtl ? TextAlign.Right : TextAlign.Left
                id: extra
                hintText: Logic.text("z. B. 0", device.lang)
                inputMode: TextFieldInputMode.NumbersAndPunctuation
                textStyle.fontSize: FontSize.Large
                input.submitKey: SubmitKey.Done
                onTextChanging: {
                    page.extraText = text;
                    page.update();
                }
            }
            TextLabel {
                topMargin: ui.du(3)
                multiline: true
                text: Logic.text("Der Anteil kommt aus dem Pocket Alltag.", device.lang)
                textStyle.fontSize: FontSize.Medium
                textStyle.color: Color.create(Logic.color("muted", device.dark))
            }
            TextLabel {
                id: netLine
                multiline: true
                textStyle.fontSize: FontSize.Medium
            }
            TextLabel {
                id: extraLine
                multiline: true
                textStyle.fontSize: FontSize.Medium
            }
            FlatButton {
                visible: page.own && page.pocket != ""
                topMargin: ui.du(3)
                text: Logic.text("Pocket löschen", device.lang)
                danger: true
                onClicked: page.finish(Logic.deletePocket(page.pocket), "")
            }
        }
    }
}
