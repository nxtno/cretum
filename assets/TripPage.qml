import bb.cascades 1.3
import "logic.js" as Logic

// One trip to save for. The date is optional, with it the page shows the amount per month.
Page {
    id: page
    property int tripId: 0
    property int until: 0        // 0 = no date
    property string nameText
    property string costText
    property string savedText
    property alias message: hint.text
    signal cancelled()
    signal changed()

    // id 0 = new
    function start(id) {
        var t = Logic.tripForm(id);
        tripId = t.id;
        until = t.until;
        nameText = t.name;
        costText = t.cost;
        savedText = t.saved;
        name.text = t.name;
        cost.text = t.cost;
        saved.text = t.saved;
        message = "";
        update();
    }

    function focusName() {
        if (!tripId) {
            name.requestFocus();
        }
    }

    function update() {
        untilStepper.show(until ? Logic.dfull(until) : "Kein Datum", "Gespart bis", true, until ? until : Logic.todayKey());
        noDate.visible = until > 0;
        info.text = Logic.tripInfo(costText, savedText, until);
    }

    function setUntil(day) {
        until = day;
        update();
    }

    function save() {
        finish(Logic.saveTrip(tripId, nameText, costText, savedText, until));
    }

    function finish(error) {
        if (error) {
            message = error;
        } else {
            changed();
        }
    }

    titleBar: TitleBar {
        title: page.tripId ? "Reise ändern" : "Neue Reise"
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
                hintText: "Reise, z. B. Norwegen"
                textStyle.fontSize: FontSize.Large
                input {
                    submitKey: SubmitKey.Next
                    onSubmitted: cost.requestFocus()
                }
                onTextChanging: {
                    page.nameText = text;
                    page.update();
                }
            }
            SectionTitle { title: "Kosten" }
            TextField {
                id: cost
                hintText: "z. B. 800"
                inputMode: TextFieldInputMode.NumbersAndPunctuation
                textStyle.fontSize: FontSize.Large
                input {
                    submitKey: SubmitKey.Next
                    onSubmitted: saved.requestFocus()
                }
                onTextChanging: {
                    page.costText = text;
                    page.update();
                }
            }
            SectionTitle { title: "Schon gespart" }
            TextField {
                id: saved
                hintText: "z. B. 200"
                inputMode: TextFieldInputMode.NumbersAndPunctuation
                textStyle.fontSize: FontSize.Large
                input.submitKey: SubmitKey.Done
                onTextChanging: {
                    page.savedText = text;
                    page.update();
                }
            }
            Label {
                id: info
                multiline: true
                textStyle.fontSize: FontSize.Small
                textStyle.color: Color.create(Logic.color("muted", device.dark))
            }
            DateStepper {
                id: untilStepper
                topMargin: ui.du(2)
                future: true
                onMoved: page.setUntil(Logic.moveDay(current, step))
                onPicked: page.setUntil(day)
            }
            FlatButton {
                id: noDate
                topMargin: ui.du(2)
                text: "Datum entfernen"
                onClicked: page.setUntil(0)
            }
            FlatButton {
                visible: page.tripId !== 0
                topMargin: ui.du(3)
                text: "Löschen"
                danger: true
                onClicked: page.finish(Logic.deleteTrip(page.tripId))
            }
        }
    }
}
