// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// What the calculation of the years until financial freedom assumes.
Page {
    id: page
    property string profitText
    property string payoutText
    property string yearText
    property alias message: hint.text
    signal cancelled()
    signal changed()

    function start() {
        var p = Logic.planForm();
        profitText = p.profit;
        payoutText = p.payout;
        yearText = p.year;
        profit.text = p.profit;
        payout.text = p.payout;
        year.text = p.year;
        message = "";
    }

    function save() {
        finish(Logic.savePlan(profitText, payoutText, yearText));
    }

    function finish(error) {
        if (error) {
            message = error;
        } else {
            changed();
        }
    }

    titleBar: TitleBar {
        title: Logic.text("Annahmen", device.lang)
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
            SectionTitle { title: Logic.text("Rendite pro Jahr in Prozent", device.lang) }
            TextField {
                textStyle.textAlign: device.rtl ? TextAlign.Right : TextAlign.Left
                id: profit
                hintText: Logic.text("z. B. 5", device.lang)
                inputMode: TextFieldInputMode.NumbersAndPunctuation
                textStyle.fontSize: FontSize.Large
                input {
                    submitKey: SubmitKey.Next
                    onSubmitted: payout.requestFocus()
                }
                onTextChanging: page.profitText = text
            }
            SectionTitle { title: Logic.text("Entnahme pro Jahr in Prozent", device.lang) }
            TextField {
                textStyle.textAlign: device.rtl ? TextAlign.Right : TextAlign.Left
                id: payout
                hintText: Logic.text("z. B. 4", device.lang)
                inputMode: TextFieldInputMode.NumbersAndPunctuation
                textStyle.fontSize: FontSize.Large
                input {
                    submitKey: SubmitKey.Next
                    onSubmitted: year.requestFocus()
                }
                onTextChanging: page.payoutText = text
            }
            SectionTitle { title: Logic.text("Jahresausgaben", device.lang) }
            TextField {
                textStyle.textAlign: device.rtl ? TextAlign.Right : TextAlign.Left
                id: year
                hintText: Logic.text("leer = aus deinen Pockets", device.lang)
                inputMode: TextFieldInputMode.NumbersAndPunctuation
                textStyle.fontSize: FontSize.Large
                input.submitKey: SubmitKey.Done
                onTextChanging: page.yearText = text
            }
            TextLabel {
                multiline: true
                text: Logic.text("Freiheitszahl = Jahresausgaben geteilt durch die Entnahme. Alles ist eine grobe Schätzung ohne Steuern und Inflation.", device.lang)
                textStyle.fontSize: FontSize.Small
                textStyle.color: Color.create(Logic.color("muted", device.dark))
            }
        }
    }
}
