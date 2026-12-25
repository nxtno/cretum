// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

Page {
    id: page
    property int incomeId: 0
    property int day: 0
    property string kind
    property string amountText
    property string noteText
    property alias message: hint.text
    signal cancelled()
    signal changed()

    // id 0 = new income
    function start(id) {
        var b = id ? Logic.findIncome(id) : null;
        incomeId = b ? id : 0;
        day = b ? b.d : Logic.todayKey();
        kind = b ? b.art : "Gehalt";
        amountText = b ? Logic.amountText(b.amt) : "";
        noteText = b && b.note ? b.note : "";
        amount.text = amountText;
        note.text = noteText;
        message = "";
        grid.fill(Logic.INCOME_ARTS, kind);
        update();
    }

    function focusAmount() {
        if (!incomeId) {
            amount.requestFocus();
        }
    }

    function update() {
        stepper.show(Logic.dayLabel(day), "", day < Logic.todayKey(), day);
    }

    function finish(error) {
        if (error) {
            message = error;
        } else {
            changed();
        }
    }

    titleBar: TitleBar {
        title: page.incomeId ? Logic.text("Einnahme ändern", device.lang) : Logic.text("Neue Einnahme", device.lang)
        dismissAction: ActionItem {
            title: Logic.text("Schließen", device.lang)
            onTriggered: page.cancelled()
        }
        acceptAction: ActionItem {
            title: Logic.text("Speichern", device.lang)
            onTriggered: page.finish(Logic.saveIncome(page.incomeId, page.amountText, page.kind, page.noteText, page.day))
        }
    }

    ScrollView {
        Container {
            horizontalAlignment: HorizontalAlignment.Fill
            leftPadding: ui.du(3)
            rightPadding: ui.du(3)
            topPadding: ui.du(2)
            bottomPadding: ui.du(3)

            TextField {

                textStyle.textAlign: device.rtl ? TextAlign.Right : TextAlign.Left
                id: amount
                hintText: Logic.text("Betrag", device.lang)
                textStyle.fontSize: FontSize.XLarge
                input.submitKey: SubmitKey.Done
                onTextChanging: page.amountText = text
            }
            TextLabel {
                id: hint
                textStyle.fontSize: FontSize.Large
                visible: text != ""
                multiline: true
                textStyle.color: Color.create(Logic.color("bad", device.dark))
            }
            TileGrid {
                id: grid
                onPicked: page.kind = value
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
                textStyle.fontSize: FontSize.Large
                topMargin: ui.du(3)
                hintText: Logic.text("Notiz (optional)", device.lang)
                input.submitKey: SubmitKey.Done
                onTextChanging: page.noteText = text
            }
            FlatButton {
                visible: page.incomeId !== 0
                topMargin: ui.du(3)
                text: Logic.text("Löschen", device.lang)
                danger: true
                onClicked: page.finish(Logic.deleteIncome(page.incomeId))
            }
        }
    }
}
