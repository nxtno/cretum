import bb.cascades 1.3
import bb.cascades.pickers 1.0
import bb.system 1.2
import "logic.js" as Logic

Page {
    id: page
    property bool stale: true   // see refresh() in main.qml
    property string pending
    property alias message: result.text
    signal imported()

    signal swiped(int step)

    function focusContent() {
        area.takeFocus();
    }

    function refresh() {
        saveButton.enabled = Logic.state != null;
    }

    function exportCsv() {
        var name = "kakeibo-export-" + Logic.fileDate() + ".csv";
        message = storage.save("shared", name, Logic.csvText()) ? Logic.T("Gespeichert: {0}", "documents/Kakeibo-Kompass/" + name) : Logic.text("Speichern ging nicht.", device.lang);
    }

    function ask(path) {
        var text = storage.loadFile(path), count = Logic.backupInfo(text);
        if (count < 0) {
            message = Logic.text("Das ist keine Kakeibo-Sicherung.", device.lang);
            return;
        }
        pending = text;
        dialog.body = Logic.T("Gefunden: {0} Buchungen. Die Daten in dieser App werden ersetzt.", count);
        dialog.show();
    }

    function apply() {
        // the old data stays available in the app's own folder
        if (!storage.save("private", "vor-import.json", Logic.stateJson())) {
            message = Logic.text("Speichern ging nicht. Es wurde nichts geändert.", device.lang);
            return;
        }
        Logic.importState(pending);
        pending = "";
        message = Logic.text("Sicherung geladen.", device.lang);
        imported();
    }

    titleBar: TitleBar { title: Logic.text("Sicherung", device.lang) }

    ScrollView {
        SwipeArea {
            id: area
            onSwiped: page.swiped(step)
            leftPadding: ui.du(3)
            rightPadding: ui.du(3)
            topPadding: ui.du(3)

            TextLabel {
                textStyle.fontSize: FontSize.Medium
                multiline: true
                text: Logic.text("Öffne die bisherige Kakeibo-App, speichere dort eine Sicherung und lade sie hier.", device.lang)
            }
            FlatButton {
                text: Logic.text("Sicherung laden", device.lang)
                topMargin: ui.du(3)
                onClicked: picker.open()
            }
            FlatButton {
                id: saveButton
                topMargin: ui.du(2)
                text: Logic.text("Jetzt sichern", device.lang)
                onClicked: {
                    var name = "kakeibo-nativ-" + Logic.fileDate() + ".json";
                    var ok = storage.save("shared", name, Logic.stateJson());
                    page.message = ok ? Logic.T("Gespeichert: {0}", "documents/Kakeibo-Kompass/" + name) : Logic.text("Speichern ging nicht.", device.lang);
                }
            }
            FlatButton {
                topMargin: ui.du(2)
                text: Logic.text("Als CSV für Excel speichern", device.lang)
                onClicked: page.exportCsv()
            }
            TextLabel {
                id: result
                textStyle.fontSize: FontSize.Medium
                multiline: true
                textStyle.fontWeight: FontWeight.W500
            }
        }
    }

    attachedObjects: [
        FilePicker {
            id: picker
            title: Logic.text("Sicherung wählen", device.lang)
            type: FileType.Other
            mode: FilePickerMode.Picker
            filter: ["*.json"]
            directories: ["/accounts/1000/shared/documents/Kakeibo-Kompass", "/accounts/1000/shared/documents", "/accounts/1000/shared/downloads"]
            onFileSelected: page.ask(selectedFiles[0])
        },
        SystemDialog {
            id: dialog
            title: Logic.text("Sicherung laden?", device.lang)
            confirmButton.label: Logic.text("Ersetzen", device.lang)
            cancelButton.label: Logic.text("Abbrechen", device.lang)
            onFinished: {
                if (value == SystemUiResult.ConfirmButtonSelection) {
                    page.apply();
                }
            }
        }
    ]
}
