// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// The message in the BlackBerry Hub every Sunday: on or off, and the time.
Page {
    id: page
    property alias on: toggle.checked
    property alias time: picker.value
    property alias message: hint.text
    signal cancelled()
    signal chosen(bool on, int minutes)

    function start(on, minutes) {
        toggle.checked = on;
        picker.value = new Date(2026, 0, 4, Math.floor(minutes / 60), minutes % 60);
        message = "";
    }

    function save() {
        var time = picker.value;
        chosen(toggle.checked, time.getHours() * 60 + time.getMinutes());
    }

    titleBar: TitleBar {
        title: Logic.text("Sonntags-Erinnerung", device.lang)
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
            topPadding: ui.du(1)
            bottomPadding: ui.du(3)

            ToggleRow {
                id: toggle
                text: Logic.text("Jeden Sonntag eine Nachricht im Hub", device.lang)
            }
            DateTimePicker {
                id: picker
                horizontalAlignment: HorizontalAlignment.Fill
                topMargin: ui.du(3)
                title: Logic.text("Uhrzeit", device.lang)
                mode: DateTimePickerMode.Time
                minuteInterval: 5
                expanded: true
                enabled: toggle.checked
            }
            TextLabel {
                topMargin: ui.du(3)
                multiline: true
                text: Logic.text("Sie kommt auch, wenn die App geschlossen ist. Ist die Routine schon fertig, bleibt es still.", device.lang)
                textStyle.fontSize: FontSize.Small
                textStyle.color: Color.create(Logic.color("muted", device.dark))
            }
            FlatButton {
                topMargin: ui.du(3)
                horizontalAlignment: HorizontalAlignment.Fill
                text: Logic.text("Testnachricht senden", device.lang)
                onClicked: {
                    var sent = reminder.postNow();
                    page.message = sent ? Logic.text("Gesendet. Schau in den Hub.", device.lang) : Logic.text("Der Hub hat die Nachricht nicht angenommen.", device.lang);
                }
            }
            TextLabel {
                id: hint
                topMargin: ui.du(2)
                visible: text != ""
                multiline: true
                textStyle.fontSize: FontSize.Medium
            }
        }
    }
}
