// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// Planned net income per month, the currency, and a template for the shares of the Pockets.
Page {
    id: page
    property string netText
    property alias plan: plans.selectedIndex
    property alias currencyIndex: currency.selectedIndex
    property alias message: hint.text
    signal cancelled()
    signal changed()

    function start() {
        netText = Logic.netText();
        net.text = netText;
        plan = 0;
        currencyIndex = Logic.currencyIndex();
        message = "";
        update();
    }

    function update() {
        shares.text = Logic.planText(plan);
    }

    function save() {
        var error = Logic.saveNet(netText, plan);
        if (error) {
            message = error;
        } else {
            Logic.setCurrency(currencyIndex);
            changed();
        }
    }

    titleBar: TitleBar {
        title: Logic.text("Netto und Plan", device.lang)
        dismissAction: ActionItem {
            title: Logic.text("Schließen", device.lang)
            onTriggered: page.cancelled()
        }
        acceptAction: ActionItem {
            title: Logic.text("Speichern", device.lang)
            onTriggered: page.save()
        }
    }

    Container {
        horizontalAlignment: HorizontalAlignment.Fill
        leftPadding: ui.du(3)
        rightPadding: ui.du(3)
        topPadding: ui.du(2)

        TextLabel {
            id: hint
            textStyle.fontSize: FontSize.Large
            visible: text != ""
            multiline: true
            textStyle.color: Color.create(Logic.color("bad", device.dark))
        }
        SectionTitle { title: Logic.text("Netto pro Monat", device.lang); topPadding: ui.du(1) }
        TextField {
            textStyle.textAlign: device.rtl ? TextAlign.Right : TextAlign.Left
            id: net
            hintText: "0,00"
            inputMode: TextFieldInputMode.NumbersAndPunctuation
            textStyle.fontSize: FontSize.Large
            input.submitKey: SubmitKey.Done
            onTextChanging: page.netText = text
        }
        TextLabel {
            multiline: true
            text: Logic.text("Gilt, bis das echte Gehalt des Monats unter Einnahmen steht.", device.lang)
            textStyle.fontSize: FontSize.Small
            textStyle.color: Color.create(Logic.color("muted", device.dark))
        }
        SectionTitle { title: Logic.text("Währung", device.lang) }
        SegmentedControl {
            id: currency
            horizontalAlignment: HorizontalAlignment.Fill
            Option { text: "€" }
            Option { text: "$" }
            Option { text: "£" }
            Option { text: "CHF" }
        }
        SectionTitle { title: Logic.text("Vorlage für die Pockets", device.lang) }
        SegmentedControl {
            id: plans
            horizontalAlignment: HorizontalAlignment.Fill
            onSelectedIndexChanged: page.update()
            Option { text: Logic.text("Eigene", device.lang) }
            Option { text: "Kakeibo" }
            Option { text: "50/30/20" }
            Option { text: Logic.text("Sparsam", device.lang) }
        }
        TextLabel {
            id: shares
            topMargin: ui.du(3)
            multiline: true
            textStyle.fontSize: FontSize.Medium
        }
        TextLabel {
            visible: page.plan > 0
            multiline: true
            text: Logic.text("Beim Speichern ersetzt die Vorlage deine jetzigen Anteile.", device.lang)
            textStyle.fontSize: FontSize.Medium
            textStyle.color: Color.create(Logic.color("warn", device.dark))
        }
    }
}
