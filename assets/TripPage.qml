// Cretum for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// One trip to save for. The date is optional, with it the page shows the amount per month.
Page {
    id: page
    property int tripId: 0
    property int until: 0        // 0 = no date
    property int since: 0        // first day of saving
    property string nameText
    property string costText
    property string savedText
    property alias message: hint.text
    property alias dates: untilStepper
    signal cancelled()
    signal changed()

    // id 0 = new
    function start(id) {
        var t = Logic.tripForm(id);
        tripId = t.id;
        until = t.until;
        since = t.since;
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
        untilStepper.show(until ? Logic.dfull(until) : Logic.text("Kein Datum", device.lang), Logic.text("Gespart bis", device.lang), true, until ? until : Logic.todayKey());
        noDate.visible = until > 0;
        sinceStepper.visible = until > 0;
        sinceStepper.show(Logic.dfull(since), Logic.text("Gespart seit", device.lang), since < Logic.todayKey(), since);
        info.text = Logic.tripInfo(costText, savedText, until);
    }

    function setUntil(day) {
        until = day;
        update();
    }

    function setSince(day) {
        since = Math.min(day, Logic.todayKey());
        update();
    }

    function save() {
        finish(Logic.saveTrip(tripId, nameText, costText, savedText, until, since));
    }

    function finish(error) {
        if (error) {
            message = error;
        } else {
            changed();
        }
    }

    titleBar: TitleBar {
        title: page.tripId ? Logic.text("Reise ändern", device.lang) : Logic.text("Neue Reise", device.lang)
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
                hintText: Logic.text("Reise, z. B. Norwegen", device.lang)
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
            SectionTitle { title: Logic.text("Kosten", device.lang) }
            TextField {
                textStyle.textAlign: device.rtl ? TextAlign.Right : TextAlign.Left
                id: cost
                hintText: Logic.text("z. B. 800", device.lang)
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
            SectionTitle { title: Logic.text("Schon gespart", device.lang) }
            TextField {
                textStyle.textAlign: device.rtl ? TextAlign.Right : TextAlign.Left
                id: saved
                hintText: Logic.text("z. B. 200", device.lang)
                inputMode: TextFieldInputMode.NumbersAndPunctuation
                textStyle.fontSize: FontSize.Large
                input.submitKey: SubmitKey.Done
                onTextChanging: {
                    page.savedText = text;
                    page.update();
                }
            }
            TextLabel {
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
            DateStepper {
                id: sinceStepper
                onMoved: page.setSince(Logic.moveDay(current, step))
                onPicked: page.setSince(day)
            }
            FlatButton {
                id: noDate
                topMargin: ui.du(2)
                text: Logic.text("Datum entfernen", device.lang)
                onClicked: page.setUntil(0)
            }
            FlatButton {
                visible: page.tripId !== 0
                topMargin: ui.du(3)
                text: Logic.text("Löschen", device.lang)
                danger: true
                onClicked: page.finish(Logic.deleteTrip(page.tripId))
            }
        }
    }
}
