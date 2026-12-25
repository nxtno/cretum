// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// Goal of the emergency fund: an amount, months of spending or months of net income. While one field is
// filled, the other two take no input.
Page {
    id: page
    property string monthsText
    property string netsText
    property string amountText
    property alias monthsField: count
    property alias netsField: nets
    property alias amountField: amount
    property alias infoText: info.text
    property alias message: hint.text
    signal cancelled()
    signal changed()

    function start() {
        var f = Logic.fundForm();
        monthsText = f.months;
        netsText = f.nets;
        amountText = f.amount;
        count.text = monthsText;
        nets.text = netsText;
        amount.text = amountText;
        update();
        message = "";
    }

    function update() {
        info.text = Logic.fundInfo(monthsText, netsText, amountText);
    }

    function save() {
        finish(Logic.saveFund(monthsText, netsText, amountText));
    }

    function finish(error) {
        if (error) {
            message = error;
        } else {
            changed();
        }
    }

    titleBar: TitleBar {
        title: Logic.text("Notgroschen", device.lang)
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
            TextLabel {
                multiline: true
                text: Logic.text("Nur eine Angabe gilt. Leere das Feld, um eine andere zu wählen.", device.lang)
                textStyle.fontSize: FontSize.Medium
            }
            SectionTitle { title: Logic.text("Ziel als Betrag", device.lang); topPadding: ui.du(3); opacity: amount.opacity }
            TextField {
                textStyle.textAlign: device.rtl ? TextAlign.Right : TextAlign.Left
                id: amount
                enabled: page.monthsText == "" && page.netsText == ""
                opacity: enabled ? 1 : 0.35    // greyed out while another field is filled
                hintText: Logic.text("z. B. 2500", device.lang)
                inputMode: TextFieldInputMode.NumbersAndPunctuation
                textStyle.fontSize: FontSize.Large
                input.submitKey: SubmitKey.Done
                onTextChanging: {
                    page.amountText = text;
                    page.update();
                }
            }
            SectionTitle { title: Logic.text("Ziel in Monatsausgaben", device.lang); topPadding: ui.du(3); opacity: count.opacity }
            TextField {
                textStyle.textAlign: device.rtl ? TextAlign.Right : TextAlign.Left
                id: count
                enabled: page.amountText == "" && page.netsText == ""
                opacity: enabled ? 1 : 0.35    // greyed out while another field is filled
                hintText: Logic.text("z. B. 3", device.lang)
                inputMode: TextFieldInputMode.NumbersAndPunctuation
                textStyle.fontSize: FontSize.Large
                input.submitKey: SubmitKey.Done
                onTextChanging: {
                    page.monthsText = text;
                    page.update();
                }
            }
            SectionTitle { title: Logic.text("Ziel in Monatsgehältern (Netto)", device.lang); topPadding: ui.du(3); opacity: nets.opacity }
            TextField {
                textStyle.textAlign: device.rtl ? TextAlign.Right : TextAlign.Left
                id: nets
                enabled: page.amountText == "" && page.monthsText == ""
                opacity: enabled ? 1 : 0.35    // greyed out while another field is filled
                hintText: Logic.text("z. B. 3", device.lang)
                inputMode: TextFieldInputMode.NumbersAndPunctuation
                textStyle.fontSize: FontSize.Large
                input.submitKey: SubmitKey.Done
                onTextChanging: {
                    page.netsText = text;
                    page.update();
                }
            }
            TextLabel {
                id: info
                visible: text != ""
                topMargin: ui.du(3)
                multiline: true
                textStyle.fontSize: FontSize.Medium
                textStyle.fontWeight: FontWeight.W500
            }
            TextLabel {
                multiline: true
                text: Logic.text("Eine Monatsausgabe ist dein Netto mal die Anteile von Fixkosten, Jahreskosten und Alltag. Der Stand kommt aus deinen Buchungen auf das Pocket Notgroschen. Hast du unter Wohlstand einen festen Stand eingetragen, gilt dieser.", device.lang)
                textStyle.fontSize: FontSize.Small
                textStyle.color: Color.create(Logic.color("muted", device.dark))
            }
        }
    }
}
