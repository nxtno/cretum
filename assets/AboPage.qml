// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

Page {
    id: page
    property int aboId: 0
    property int first: 0
    property int cancel: 0       // 0 = no date
    property string nameText
    property string amountText
    property alias interval: every.selectedIndex
    property alias message: hint.text
    signal cancelled()
    signal changed()

    // id 0 = new
    function start(id) {
        var a = Logic.aboForm(id);
        aboId = a.id;
        first = a.first;
        cancel = a.cancel;
        nameText = a.name;
        amountText = a.amount;
        name.text = a.name;
        amount.text = a.amount;
        interval = a.interval;
        message = "";
        update();
    }

    function focusName() {
        if (!aboId) {
            name.requestFocus();
        }
    }

    function update() {
        firstStepper.show(Logic.dfull(first), Logic.text("Tag einer Abbuchung", device.lang), true, first);
        cancelStepper.show(cancel ? Logic.dfull(cancel) : Logic.text("Kein Datum", device.lang), Logic.text("Kündbar bis", device.lang), true, cancel ? cancel : Logic.todayKey());
        noCancel.visible = cancel > 0;
    }

    function setCancel(day) {
        cancel = day;
        update();
    }

    function save() {
        finish(Logic.saveAbo(aboId, nameText, amountText, interval, first, cancel));
    }

    function finish(error) {
        if (error) {
            message = error;
        } else {
            changed();
        }
    }

    titleBar: TitleBar {
        title: page.aboId ? Logic.text("Abo ändern", device.lang) : Logic.text("Neues Abo", device.lang)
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
                hintText: Logic.text("Name", device.lang)
                textStyle.fontSize: FontSize.Large
                input {
                    submitKey: SubmitKey.Next
                    onSubmitted: amount.requestFocus()
                }
                onTextChanging: page.nameText = text
            }
            TextField {
                textStyle.textAlign: device.rtl ? TextAlign.Right : TextAlign.Left
                id: amount
                topMargin: ui.du(2)
                hintText: Logic.text("Betrag pro Abbuchung", device.lang)
                textStyle.fontSize: FontSize.Large
                input.submitKey: SubmitKey.Done
                onTextChanging: page.amountText = text
            }
            SegmentedControl {
                id: every
                topMargin: ui.du(3)
                horizontalAlignment: HorizontalAlignment.Fill
                Option { text: Logic.text("Monat", device.lang) }
                Option { text: Logic.text("Quartal", device.lang) }
                Option { text: Logic.text("Halbjahr", device.lang) }
                Option { text: Logic.text("Jahr", device.lang) }
            }
            DateStepper {
                id: firstStepper
                topMargin: ui.du(3)
                future: true
                onMoved: {
                    page.first = Logic.moveDay(page.first, step);
                    page.update();
                }
                onPicked: {
                    page.first = day;
                    page.update();
                }
            }
            DateStepper {
                id: cancelStepper
                topMargin: ui.du(2)
                future: true
                onMoved: page.setCancel(Logic.moveDay(current, step))
                onPicked: page.setCancel(day)
            }
            FlatButton {
                id: noCancel
                topMargin: ui.du(2)
                text: Logic.text("Kündigungsdatum entfernen", device.lang)
                onClicked: page.setCancel(0)
            }
            FlatButton {
                visible: page.aboId !== 0
                topMargin: ui.du(2)
                text: Logic.text("Löschen", device.lang)
                danger: true
                onClicked: page.finish(Logic.deleteAbo(page.aboId))
            }
        }
    }
}
