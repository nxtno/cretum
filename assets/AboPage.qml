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
        firstStepper.show(Logic.dfull(first), "Tag einer Abbuchung", true, first);
        cancelStepper.show(cancel ? Logic.dfull(cancel) : "Kein Datum", "Kündbar bis", true, cancel ? cancel : Logic.todayKey());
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
        title: page.aboId ? "Abo ändern" : "Neues Abo"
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
                hintText: "Name"
                textStyle.fontSize: FontSize.Large
                input {
                    submitKey: SubmitKey.Next
                    onSubmitted: amount.requestFocus()
                }
                onTextChanging: page.nameText = text
            }
            TextField {
                id: amount
                topMargin: ui.du(2)
                hintText: "Betrag pro Abbuchung"
                textStyle.fontSize: FontSize.Large
                input.submitKey: SubmitKey.Done
                onTextChanging: page.amountText = text
            }
            SegmentedControl {
                id: every
                topMargin: ui.du(3)
                horizontalAlignment: HorizontalAlignment.Fill
                Option { text: "Monat" }
                Option { text: "Quartal" }
                Option { text: "Halbjahr" }
                Option { text: "Jahr" }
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
                text: "Kündigungsdatum entfernen"
                onClicked: page.setCancel(0)
            }
            FlatButton {
                visible: page.aboId !== 0
                topMargin: ui.du(2)
                text: "Löschen"
                danger: true
                onClicked: page.finish(Logic.deleteAbo(page.aboId))
            }
        }
    }
}
