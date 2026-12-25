// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// One debt. The rest is typed in by hand, bookings do not change it.
Page {
    id: page
    property int debtId: 0
    property string nameText
    property string restText
    property string interestText
    property string rateText
    property alias message: hint.text
    signal cancelled()
    signal changed()

    // id 0 = new
    function start(id) {
        var d = Logic.debtForm(id);
        debtId = d.id;
        nameText = d.name;
        restText = d.rest;
        interestText = d.interest;
        rateText = d.rate;
        name.text = d.name;
        rest.text = d.rest;
        interest.text = d.interest;
        rate.text = d.rate;
        message = "";
        update();
    }

    function focusName() {
        if (!debtId) {
            name.requestFocus();
        }
    }

    function update() {
        info.text = Logic.debtInfo(restText, interestText, rateText);
    }

    function save() {
        finish(Logic.saveDebt(debtId, nameText, restText, interestText, rateText));
    }

    function finish(error) {
        if (error) {
            message = error;
        } else {
            changed();
        }
    }

    titleBar: TitleBar {
        title: page.debtId ? Logic.text("Schuld ändern", device.lang) : Logic.text("Neue Schuld", device.lang)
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
                hintText: Logic.text("Bei wem, z. B. Bank", device.lang)
                textStyle.fontSize: FontSize.Large
                input {
                    submitKey: SubmitKey.Next
                    onSubmitted: rest.requestFocus()
                }
                onTextChanging: {
                    page.nameText = text;
                    page.update();
                }
            }
            SectionTitle { title: Logic.text("Noch offen", device.lang) }
            TextField {
                textStyle.textAlign: device.rtl ? TextAlign.Right : TextAlign.Left
                id: rest
                hintText: Logic.text("z. B. 500", device.lang)
                inputMode: TextFieldInputMode.NumbersAndPunctuation
                textStyle.fontSize: FontSize.Large
                input {
                    submitKey: SubmitKey.Next
                    onSubmitted: rate.requestFocus()
                }
                onTextChanging: {
                    page.restText = text;
                    page.update();
                }
            }
            SectionTitle { title: Logic.text("Rate pro Monat", device.lang) }
            TextField {
                textStyle.textAlign: device.rtl ? TextAlign.Right : TextAlign.Left
                id: rate
                hintText: Logic.text("z. B. 40", device.lang)
                inputMode: TextFieldInputMode.NumbersAndPunctuation
                textStyle.fontSize: FontSize.Large
                input {
                    submitKey: SubmitKey.Next
                    onSubmitted: interest.requestFocus()
                }
                onTextChanging: {
                    page.rateText = text;
                    page.update();
                }
            }
            SectionTitle { title: Logic.text("Zins pro Jahr in Prozent", device.lang) }
            TextField {
                textStyle.textAlign: device.rtl ? TextAlign.Right : TextAlign.Left
                id: interest
                hintText: Logic.text("leer = ohne Zins", device.lang)
                inputMode: TextFieldInputMode.NumbersAndPunctuation
                textStyle.fontSize: FontSize.Large
                input.submitKey: SubmitKey.Done
                onTextChanging: {
                    page.interestText = text;
                    page.update();
                }
            }
            TextLabel {
                id: info
                multiline: true
                textStyle.fontSize: FontSize.Small
                textStyle.color: Color.create(Logic.color("muted", device.dark))
            }
            FlatButton {
                visible: page.debtId !== 0
                topMargin: ui.du(3)
                text: Logic.text("Löschen", device.lang)
                danger: true
                onClicked: page.finish(Logic.deleteDebt(page.debtId))
            }
        }
    }
}
