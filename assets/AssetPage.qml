import bb.cascades 1.3
import "logic.js" as Logic

// One asset: its name and what it is worth now.
Page {
    id: page
    property int index: 0
    property bool fixedName: false
    property string nameText
    property string standText
    property alias message: hint.text
    signal cancelled()
    signal changed()

    function start(i) {
        var a = Logic.assetForm(i);
        index = i;
        fixedName = a.fixed;
        nameText = a.name;
        standText = a.stand;
        name.text = a.name;
        stand.text = a.stand;
        message = "";
    }

    function save() {
        finish(Logic.saveAsset(index, nameText, standText));
    }

    function finish(error) {
        if (error) {
            message = error;
        } else {
            changed();
        }
    }

    titleBar: TitleBar {
        title: page.fixedName ? page.nameText : "Anlage ändern"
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
                id: name
                visible: !page.fixedName
                hintText: "Name"
                textStyle.fontSize: FontSize.Large
                input {
                    submitKey: SubmitKey.Next
                    onSubmitted: stand.requestFocus()
                }
                onTextChanging: page.nameText = text
            }
            SectionTitle { title: "Aktueller Stand" }
            TextField {
                id: stand
                hintText: "leer = eingezahlter Betrag"
                inputMode: TextFieldInputMode.NumbersAndPunctuation
                textStyle.fontSize: FontSize.Large
                input.submitKey: SubmitKey.Done
                onTextChanging: page.standText = text
            }
            Label {
                multiline: true
                text: "Trage den Stand etwa einmal im Monat aus deiner Bank-App ein. Bleibt das Feld leer, zählt der eingezahlte Betrag."
                textStyle.fontSize: FontSize.Small
                textStyle.color: Color.create(Logic.color("muted", device.dark))
            }
        }
    }
}
