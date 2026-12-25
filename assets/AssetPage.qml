// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// One asset: its name and what it is worth now. A minus takes money out, see saveAsset() in logic.js.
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
        nameText = a.fixed ? a.name : Logic.T(a.name);
        standText = a.stand;
        name.text = nameText;
        stand.text = a.stand;
        message = "";
        update();
        var h = Logic.assetHistory(i);
        history.show(h.lines, h.scale, true);
        historyText.text = h.text;
    }

    function update() {
        info.text = Logic.standInfo(index, standText);
        info.textStyle.color = Color.create(Logic.takesOut(index, standText) ? Logic.color("warn", device.dark) : Logic.color("muted", device.dark));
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
        title: page.fixedName ? Logic.text(page.nameText, device.lang) : Logic.text("Anlage ändern", device.lang)
        dismissAction: ActionItem {
            title: Logic.text("Schließen", device.lang)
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
                id: name
                visible: !page.fixedName
                hintText: Logic.text("Name", device.lang)
                textStyle.fontSize: FontSize.Large
                input {
                    submitKey: SubmitKey.Next
                    onSubmitted: stand.requestFocus()
                }
                onTextChanging: page.nameText = text
            }
            SectionTitle { title: Logic.text("Aktueller Stand", device.lang) }
            TextField {
                textStyle.textAlign: device.rtl ? TextAlign.Right : TextAlign.Left
                id: stand
                hintText: Logic.text("leer = eingezahlter Betrag", device.lang)
                inputMode: TextFieldInputMode.NumbersAndPunctuation
                textStyle.fontSize: FontSize.Large
                input.submitKey: SubmitKey.Done
                onTextChanging: {
                    page.standText = text;
                    page.update();
                }
            }
            TextLabel {
                multiline: true
                text: Logic.text("Trage den Stand etwa einmal im Monat aus deiner Bank-App ein. Bleibt das Feld leer, zählt der eingezahlte Betrag.", device.lang)
                textStyle.fontSize: FontSize.Small
                textStyle.color: Color.create(Logic.color("muted", device.dark))
            }
            TextLabel {
                id: info
                multiline: true
                textStyle.fontSize: FontSize.Small
            }
            LineChart {
                id: history
                topMargin: ui.du(3)
                space: 30
                caption: Logic.text("Grün: Wert. Gestrichelt: eingezahlt.", device.lang)
            }
            TextLabel {
                id: historyText
                multiline: true
                textStyle.fontSize: FontSize.Medium
            }
        }
    }
}
