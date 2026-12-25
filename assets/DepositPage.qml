// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// Money that went into an asset, with a minus out of it. It counts for the savings rate, except for Pockets and old holdings.
Page {
    id: page
    property int depositId: 0
    property int day: 0
    property string asset
    property string amountText
    property string noteText
    property alias message: hint.text
    signal cancelled()
    signal changed()

    // id 0 = new
    function start(id) {
        var d = Logic.depositForm(id);
        depositId = d.id;
        day = d.day;
        asset = d.asset;
        amountText = d.amount;
        noteText = d.note;
        amount.text = d.amount;
        note.text = d.note;
        tiles.fill(Logic.assetNames(), asset);
        message = "";
        update();
        showInfo();
    }

    function showInfo() {
        info.text = Logic.moveInfo(asset, amountText);
    }

    function focusAmount() {
        if (!depositId) {
            amount.requestFocus();
        }
    }

    function update() {
        stepper.show(Logic.dayLabel(day), Logic.text("Datum", device.lang), day < Logic.todayKey(), day);
    }

    function save() {
        finish(Logic.saveDeposit(depositId, amountText, asset, day, noteText));
    }

    function finish(error) {
        if (error) {
            message = error;
        } else {
            changed();
        }
    }

    titleBar: TitleBar {
        title: page.depositId ? Logic.text("Einzahlung ändern", device.lang) : Logic.text("Neue Einzahlung", device.lang)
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
                id: amount
                hintText: Logic.text("Betrag", device.lang)
                inputMode: TextFieldInputMode.NumbersAndPunctuation
                textStyle.fontSize: FontSize.Large
                input.submitKey: SubmitKey.Done
                onTextChanging: {
                    page.amountText = text;
                    page.showInfo();
                }
            }
            TextLabel {
                id: info
                multiline: true
                textStyle.fontSize: FontSize.Small
                textStyle.color: Color.create(Logic.color("muted", device.dark))
            }
            TileGrid {
                id: tiles
                topMargin: ui.du(1.5)
                compact: true
                columns: 3
                onPicked: {
                    page.asset = value;
                    page.showInfo();
                }
            }
            DateStepper {
                id: stepper
                topMargin: ui.du(3)
                onMoved: {
                    page.day = Logic.shiftDay(page.day, step);
                    page.update();
                }
                onPicked: {
                    page.day = day;
                    page.update();
                }
            }
            TextField {
                textStyle.textAlign: device.rtl ? TextAlign.Right : TextAlign.Left
                id: note
                topMargin: ui.du(2)
                hintText: Logic.text("Notiz, z. B. Sparplan", device.lang)
                textStyle.fontSize: FontSize.Large
                input.submitKey: SubmitKey.Done
                onTextChanging: page.noteText = text
            }
            TextLabel {
                multiline: true
                text: Logic.text("Beginnt die Notiz mit „Altbestand“, zählt die Einzahlung nicht zur Sparrate.", device.lang)
                textStyle.fontSize: FontSize.Small
                textStyle.color: Color.create(Logic.color("muted", device.dark))
            }
            FlatButton {
                visible: page.depositId !== 0
                topMargin: ui.du(3)
                text: Logic.text("Löschen", device.lang)
                danger: true
                onClicked: page.finish(Logic.deleteDeposit(page.depositId))
            }
        }
    }
}
