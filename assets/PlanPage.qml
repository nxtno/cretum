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
        title: "Annahmen"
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
            SectionTitle { title: "Rendite pro Jahr in Prozent" }
            TextField {
                id: profit
                hintText: "z. B. 5"
                inputMode: TextFieldInputMode.NumbersAndPunctuation
                textStyle.fontSize: FontSize.Large
                input {
                    submitKey: SubmitKey.Next
                    onSubmitted: payout.requestFocus()
                }
                onTextChanging: page.profitText = text
            }
            SectionTitle { title: "Entnahme pro Jahr in Prozent" }
            TextField {
                id: payout
                hintText: "z. B. 4"
                inputMode: TextFieldInputMode.NumbersAndPunctuation
                textStyle.fontSize: FontSize.Large
                input {
                    submitKey: SubmitKey.Next
                    onSubmitted: year.requestFocus()
                }
                onTextChanging: page.payoutText = text
            }
            SectionTitle { title: "Jahresausgaben" }
            TextField {
                id: year
                hintText: "leer = aus deinen Pockets"
                inputMode: TextFieldInputMode.NumbersAndPunctuation
                textStyle.fontSize: FontSize.Large
                input.submitKey: SubmitKey.Done
                onTextChanging: page.yearText = text
            }
            Label {
                multiline: true
                text: "Freiheitszahl = Jahresausgaben geteilt durch die Entnahme. Alles ist eine grobe Schätzung ohne Steuern und Inflation."
                textStyle.fontSize: FontSize.Small
                textStyle.color: Color.create(Logic.color("muted", device.dark))
            }
        }
    }
}
