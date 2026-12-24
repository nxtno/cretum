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
        title: page.pocket == "" ? "Neues Pocket" : page.pocket
        dismissAction: ActionItem {
            title: "Abbrechen"
            onTriggered: page.cancelled()
        }
        acceptAction: ActionItem {
            title: "Speichern"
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

            Label {
                id: hint
                textStyle.fontSize: FontSize.Large
                visible: text != ""
                multiline: true
                textStyle.color: Color.create(Logic.color("bad", device.dark))
            }
            TextField {
                id: nameField
                visible: page.own
                hintText: "Name, z. B. Werkstatt"
                maximumLength: 18
                textStyle.fontSize: FontSize.Large
                input {
                    submitKey: SubmitKey.Next
                    onSubmitted: share.requestFocus()
                }
                onTextChanging: page.nameText = text
            }
            SectionTitle { title: "Prozent vom Netto" }
            TextField {
                id: share
                hintText: "z. B. 5"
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
            SectionTitle { title: "Prozent der Extras (Bonus, Verkauf)" }
            TextField {
                id: extra
                hintText: "z. B. 0"
                inputMode: TextFieldInputMode.NumbersAndPunctuation
                textStyle.fontSize: FontSize.Large
                input.submitKey: SubmitKey.Done
                onTextChanging: {
                    page.extraText = text;
                    page.update();
                }
            }
            Label {
                topMargin: ui.du(3)
                multiline: true
                text: "Der Anteil kommt aus dem Pocket Alltag."
                textStyle.fontSize: FontSize.Medium
                textStyle.color: Color.create(Logic.color("muted", device.dark))
            }
            Label {
                id: netLine
                multiline: true
                textStyle.fontSize: FontSize.Medium
            }
            Label {
                id: extraLine
                multiline: true
                textStyle.fontSize: FontSize.Medium
            }
            FlatButton {
                visible: page.own && page.pocket != ""
                topMargin: ui.du(3)
                text: "Pocket löschen"
                danger: true
                onClicked: page.finish(Logic.deletePocket(page.pocket), "")
            }
        }
    }
}
