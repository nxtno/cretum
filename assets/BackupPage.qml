import bb.cascades 1.3
import bb.cascades.pickers 1.0
import bb.system 1.2
import "logic.js" as Logic

Page {
    id: page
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

    function ask(path) {
        var text = storage.loadFile(path), count = Logic.backupInfo(text);
        if (count < 0) {
            message = "Das ist keine Kakeibo-Sicherung.";
            return;
        }
        pending = text;
        dialog.body = "Gefunden: " + count + " Buchungen. Die Daten in dieser App werden ersetzt.";
        dialog.show();
    }

    function apply() {
        // the old data stays available in the app's own folder
        if (!storage.save("private", "vor-import.json", Logic.stateJson())) {
            message = "Speichern ging nicht. Es wurde nichts geändert.";
            return;
        }
        Logic.importState(pending);
        pending = "";
        message = "Sicherung geladen.";
        imported();
    }

    titleBar: TitleBar { title: "Sicherung" }

    ScrollView {
        SwipeArea {
            id: area
            onSwiped: page.swiped(step)
            leftPadding: ui.du(3)
            rightPadding: ui.du(3)
            topPadding: ui.du(3)

            Label {
                textStyle.fontSize: FontSize.Medium
                multiline: true
                text: "Öffne die bisherige Kakeibo-App, speichere dort eine Sicherung und lade sie hier."
            }
            FlatButton {
                text: "Sicherung laden"
                topMargin: ui.du(3)
                onClicked: picker.open()
            }
            FlatButton {
                id: saveButton
                topMargin: ui.du(2)
                text: "Jetzt sichern"
                onClicked: {
                    var name = "kakeibo-nativ-" + Logic.fileDate() + ".json";
                    var ok = storage.save("shared", name, Logic.stateJson());
                    page.message = ok ? "Gespeichert: documents/Kakeibo-Kompass/" + name : "Speichern ging nicht.";
                }
            }
            Label {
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
            title: "Sicherung wählen"
            type: FileType.Other
            mode: FilePickerMode.Picker
            filter: ["*.json"]
            directories: ["/accounts/1000/shared/documents/Kakeibo-Kompass", "/accounts/1000/shared/documents", "/accounts/1000/shared/downloads"]
            onFileSelected: page.ask(selectedFiles[0])
        },
        SystemDialog {
            id: dialog
            title: "Sicherung laden?"
            confirmButton.label: "Ersetzen"
            cancelButton.label: "Abbrechen"
            onFinished: {
                if (value == SystemUiResult.ConfirmButtonSelection) {
                    page.apply();
                }
            }
        }
    ]
}
