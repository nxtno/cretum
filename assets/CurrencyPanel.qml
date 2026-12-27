// Cretum for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import bb.system 1.2
import "logic.js" as Logic

// The currencies in the black panel. It asks before a change when there are amounts already, and for the
// sign of a currency that is not in the list.
SidePanel {
    id: dialog
    property string choice: ""        // handled when the panel is gone, so nothing jerks
    property string sign: ""          // only for an own currency
    property alias question: confirm
    property alias prompt: signPrompt
    signal changed()

    function show() {
        reset();
        choice = "";
        sign = "";
        fill();
        start();
    }

    function fill() {
        var all = Logic.currencyChoices(), i, j, line, box, c;
        for (i = 0; i < lines.count(); i++) {
            line = lines.at(i);
            for (j = 0; j < line.count(); j++) {
                c = all[i * 2 + j];
                box = line.at(j);
                box.lang = c[0];
                box.text = c[1];
                box.chosen = c[2];
            }
        }
    }

    function pick(code) {
        if (still()) {
            choice = code;
            leave();
        }
    }

    function askSign(again) {
        signPrompt.body = again ? Logic.text("Bitte 1 bis 4 Zeichen, ohne Ziffern und Punkt.", device.lang) : Logic.text("Zeichen oder Kürzel, höchstens 4 Zeichen, z. B. kr", device.lang);
        signPrompt.inputField.defaultText = Logic.ownSign();
        signPrompt.show();
    }

    function signTyped(text) {
        sign = Logic.checkedSign(text);
        if (sign == "") {
            askSign(true);
        } else {
            ask();
        }
    }

    function ask() {
        if (Logic.hasAmounts()) {
            confirm.show();
        } else {
            apply();
        }
    }

    function apply() {
        Logic.setCurrency(choice, sign);
        changed();
    }

    panelWidth: ui.du(62)
    onClosed: {
        if (leaving && choice == Logic.OWN_CURRENCY) {
            askSign(false);
        } else if (leaving && choice != "" && choice != Logic.currency().code) {
            ask();
        }
    }

    body: Container {
        id: lines
        horizontalAlignment: HorizontalAlignment.Fill
        verticalAlignment: VerticalAlignment.Center
        PanelPair { tall: 9; onTapped: dialog.pick(lang) }
        PanelPair { tall: 9; onTapped: dialog.pick(lang) }
        PanelPair { tall: 9; onTapped: dialog.pick(lang) }
        PanelPair { tall: 9; onTapped: dialog.pick(lang) }
        PanelPair { tall: 9; onTapped: dialog.pick(lang) }
        PanelPair { tall: 9; onTapped: dialog.pick(lang) }
        PanelPair { tall: 9; onTapped: dialog.pick(lang) }
        PanelPair { tall: 9; onTapped: dialog.pick(lang) }
    }

    attachedObjects: [
        SystemDialog {
            id: confirm
            title: Logic.text("Währung wechseln?", device.lang)
            body: Logic.text("Es ändert sich nur das Zeichen. Deine Beträge werden nicht umgerechnet.", device.lang)
            confirmButton.label: Logic.text("Wechseln", device.lang)
            cancelButton.label: Logic.text("Schließen", device.lang)
            onFinished: {
                if (value == SystemUiResult.ConfirmButtonSelection) {
                    dialog.apply();
                }
            }
        },
        SystemPrompt {
            id: signPrompt
            title: Logic.text("Eigene Währung", device.lang)
            confirmButton.label: Logic.text("Weiter", device.lang)
            cancelButton.label: Logic.text("Schließen", device.lang)
            onFinished: {
                if (value == SystemUiResult.ConfirmButtonSelection) {
                    dialog.signTyped(signPrompt.inputFieldTextEntry());
                }
            }
        }
    ]
}
