// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import bb.cascades.pickers 1.0
import bb.system 1.2
import "logic.js" as Logic

// Opened from the settings: the automatic backup, the newest backups of both places to load, and saving by hand.
Page {
    id: page
    property string pending
    property variant files: []      // the rows of the list
    property alias message: result.text
    signal imported()
    signal closed()

    function start() {
        message = "";
        refresh();
    }

    function refresh() {
        var card = storage.list("sdcard", "*.json"), phone = storage.list("shared", "*.json"), b = Logic.lastBackup(card, phone, storage.ready("sdcard"));
        files = Logic.backupFiles(card, phone).slice(0, 4);
        list.fill(Logic.backupRows(files));
        none.visible = files.length == 0;
        last.value = b.value;
        last.detail = b.detail;
    }

    function load(index) {
        ask(storage.folder(files[index].area) + "/" + files[index].name);
    }

    function saveByHand() {
        var name = "kakeibo-nativ-" + Logic.fileDate() + ".json", ok = storage.save("shared", name, Logic.stateJson());
        refresh();
        message = ok ? Logic.T("Gespeichert: {0}", "documents/Kakeibo-Kompass/" + name) : Logic.text("Speichern ging nicht.", device.lang);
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

    titleBar: TitleBar {
        title: Logic.text("Sicherung", device.lang)
        dismissAction: ActionItem {
            title: Logic.text("Schließen", device.lang)
            onTriggered: page.closed()
        }
    }

    ScrollView {
        Container {
            horizontalAlignment: HorizontalAlignment.Fill
            leftPadding: ui.du(3)
            rightPadding: ui.du(3)
            topPadding: ui.du(1)
            bottomPadding: ui.du(3)

            ValueRow { id: last; title: Logic.text("Letzte automatische Sicherung", device.lang) }
            SectionTitle { title: Logic.text("Sicherung laden", device.lang) }
            TextLabel {
                id: none
                multiline: true
                textStyle.fontSize: FontSize.Medium
                textStyle.color: Color.create(Logic.color("muted", device.dark))
                text: Logic.text("Öffne die bisherige Kakeibo-App, speichere dort eine Sicherung und lade sie hier.", device.lang)
            }
            RowList {
                id: list
                onTapped: page.load(key - 1)
            }
            FlatButton {
                text: Logic.text("Andere Datei wählen", device.lang)
                topMargin: ui.du(2)
                onClicked: picker.open()
            }
            SectionTitle { title: Logic.text("Selbst sichern", device.lang) }
            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                topMargin: ui.du(1)
                layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
                FlatButton {
                    rightMargin: device.rtl ? 0 : ui.du(1.5)
                    leftMargin: device.rtl ? ui.du(1.5) : 0
                    layoutProperties: StackLayoutProperties { spaceQuota: 1 }
                    text: Logic.text("Jetzt sichern", device.lang)
                    onClicked: page.saveByHand()
                }
                FlatButton {
                    layoutProperties: StackLayoutProperties { spaceQuota: 1 }
                    text: Logic.text("CSV für Excel", device.lang)
                    onClicked: page.exportCsv()
                }
            }
            TextLabel {
                id: result
                visible: text != ""
                topMargin: ui.du(2)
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
            directories: ["/accounts/1000/shared/documents/Kakeibo-Kompass", "/accounts/1000/shared/documents", "/accounts/1000/shared/downloads", "/accounts/1000/removable/sdcard/backup"]
            onFileSelected: page.ask(selectedFiles[0])
        },
        SystemDialog {
            id: dialog
            title: Logic.text("Sicherung laden?", device.lang)
            confirmButton.label: Logic.text("Ersetzen", device.lang)
            cancelButton.label: Logic.text("Schließen", device.lang)
            onFinished: {
                if (value == SystemUiResult.ConfirmButtonSelection) {
                    page.apply();
                }
            }
        }
    ]
}
