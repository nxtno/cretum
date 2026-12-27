// Cretum for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// Setup on a new phone: five short steps and the first result. It only asks for what "free today" needs,
// everything else comes later on its own page. Repeated from the introduction it is a trial: nothing is
// saved before the last step, see main.qml.
Page {
    id: page
    property int step: 1            // 1 start, 2 net, 3 fixed costs, 4 plan, 5 this month, 6 done
    property bool trial: false      // repeated, there is data already
    property bool imported: false   // a backup was loaded instead
    property string netText
    property string spentText
    property alias message: hint.text
    property alias costs: costRows
    property alias planRows: plan
    property alias languagePanel: languages
    property alias currencyPanel: currencies
    signal cancelled()
    signal reached()                // a step was passed, its values can be saved
    signal completed()              // the last question is answered
    signal closed(bool booking)
    signal chooseLang(string lang)
    signal loadBackup()
    signal editPocket(string pocket)
    signal choosePin()

    function start(repeated) {
        trial = repeated;
        imported = false;
        show(repeated ? 1 : Logic.setupStep());
    }

    function show(n) {
        step = n;
        message = "";
        progress.fill(Logic.setupParts(n));
        if (n == 2) {
            netText = Logic.netText();
            net.text = netText;
            net.hintText = Logic.amountText(0);
        } else if (n == 3) {
            var texts = Logic.setupCosts();
            for (var i = 0; i < costRows.count(); i++) {
                costRows.at(i).setAmount(texts[i]);
            }
        } else if (n == 5) {
            spentText = Logic.spentGuess();
            spent.text = spentText;
            spent.hintText = Logic.amountText(0);
        }
        refresh();
        focusContent();
    }

    // also after a sheet above this page
    function refresh() {
        if (step == 1) {
            if (!trial) {
                Logic.guessCurrency(device.lang);
            }
            currencyButton.text = Logic.text("Währung", device.lang) + ": " + Logic.currencyName();
        } else if (step == 3) {
            updateCosts();
        } else if (step == 4) {
            plan.fill(Logic.setupRows());
            planNote.text = Logic.setupNote();
        } else if (step == 5) {
            updateSpent();
        } else if (step == 6) {
            var r = Logic.setupResult();
            free.text = r.free;
            result.text = r.text;
            free.visible = r.free != "";
            freeTitle.visible = r.free != "";
            pinButton.visible = !Logic.hasPin();
        }
    }

    function focusContent() {
        if (step == 2) {
            net.requestFocus();
        } else if (step == 3) {
            costRows.at(0).focusAmount();
        } else if (step == 5) {
            spent.requestFocus();
        }
    }

    function costTexts() {
        var out = [];
        for (var i = 0; i < costRows.count(); i++) {
            out.push(costRows.at(i).typed);
        }
        return out;
    }

    function updateCosts() {
        sum.text = Logic.costsText(costTexts());
    }

    function updateSpent() {
        rest.text = Logic.spentText(spentText);
    }

    function next() {
        var error = "";
        if (step == 2) {
            error = Logic.saveNet(netText, 0);
        } else if (step == 3) {
            error = Logic.saveCosts(costTexts());
        } else if (step == 5) {
            error = Logic.saveSpent(spentText);
        }
        if (error) {
            message = error;
        } else {
            go(Logic.setupNext(step));
        }
    }

    function go(n) {
        if (n == 6) {
            completed();
        } else {
            Logic.rememberStep(n);
            reached();
            show(n);
        }
    }

    titleBar: TitleBar {
        title: Logic.text("Einrichtung", device.lang)
        dismissAction: ActionItem {
            title: page.step == 1 || page.step == 6 ? Logic.text("Schließen", device.lang) : Logic.text("Zurück", device.lang)
            onTriggered: {
                if (page.step == 1) {
                    page.cancelled();
                } else if (page.step == 6) {
                    page.closed(false);
                } else {
                    page.show(page.step - 1);
                }
            }
        }
        acceptAction: ActionItem {
            title: page.step == 6 ? Logic.text("Fertig", device.lang) : (page.step == 4 ? Logic.text("Passt so", device.lang) : Logic.text("Weiter", device.lang))
            onTriggered: {
                if (page.step == 6) {
                    page.closed(false);
                } else {
                    page.next();
                }
            }
        }
    }

    Container {
        horizontalAlignment: HorizontalAlignment.Fill
        verticalAlignment: VerticalAlignment.Fill

        // small phones have less room above their keyboard than the Passport
        Container {
            horizontalAlignment: HorizontalAlignment.Fill
            layoutProperties: StackLayoutProperties { spaceQuota: 1 }
            ScrollView {
                Container {
                    horizontalAlignment: HorizontalAlignment.Fill
                    leftPadding: ui.du(3)
                    rightPadding: ui.du(3)
                    topPadding: ui.du(3)

                    ShareBar { id: progress; gap: 1; thick: 0.8 }
                    TextLabel {
                        id: heading
                        topMargin: ui.du(3)
                        multiline: true
                        textStyle.fontSize: FontSize.XLarge
                        textStyle.color: Color.create(Logic.color("ok", device.dark))
                        text: Logic.setupTitle(page.step, device.lang)
                    }
                    TextLabel {
                        visible: text != ""
                        topMargin: ui.du(1)
                        multiline: true
                        textStyle.fontSize: FontSize.Medium
                        textStyle.color: Color.create(Logic.color("muted", device.dark))
                        text: Logic.setupHelp(page.step, page.trial, device.lang)
                    }
                    TextLabel {
                        id: hint
                        visible: text != ""
                        topMargin: ui.du(1)
                        multiline: true
                        textStyle.fontSize: FontSize.Medium
                        textStyle.color: Color.create(Logic.color("bad", device.dark))
                    }

                    // 1: language and currency, or everything from a backup
                    Container {
                        visible: page.step == 1
                        horizontalAlignment: HorizontalAlignment.Fill
                        topPadding: ui.du(3)
                        FlatButton {
                            text: Logic.text("Sprache", device.lang)
                            onClicked: languages.show()
                        }
                        FlatButton {
                            id: currencyButton
                            topMargin: ui.du(2)
                            onClicked: currencies.show()
                        }
                        FlatButton {
                            visible: !page.trial
                            topMargin: ui.du(2)
                            text: Logic.text("Sicherung laden", device.lang)
                            onClicked: page.loadBackup()
                        }
                    }

                    // 2: net
                    Container {
                        visible: page.step == 2
                        horizontalAlignment: HorizontalAlignment.Fill
                        topPadding: ui.du(3)
                        TextField {
                            id: net
                            textStyle.textAlign: device.rtl ? TextAlign.Right : TextAlign.Left
                            inputMode: TextFieldInputMode.NumbersAndPunctuation
                            textStyle.fontSize: FontSize.XLarge
                            input {
                                submitKey: SubmitKey.Next
                                onSubmitted: page.next()
                            }
                            onTextChanging: page.netText = text
                        }
                    }

                    // 3: fixed costs as amounts, the app works out the percentage
                    Container {
                        visible: page.step == 3
                        horizontalAlignment: HorizontalAlignment.Fill
                        topPadding: ui.du(2)
                        Container {
                            id: costRows
                            horizontalAlignment: HorizontalAlignment.Fill
                            CostRow { title: Logic.text("Miete und Strom", device.lang); onChanged: page.updateCosts(); onSubmitted: costRows.at(1).focusAmount() }
                            CostRow { title: Logic.text("Versicherungen", device.lang); onChanged: page.updateCosts(); onSubmitted: costRows.at(2).focusAmount() }
                            CostRow { title: Logic.text("Handy und Internet", device.lang); onChanged: page.updateCosts(); onSubmitted: costRows.at(3).focusAmount() }
                            CostRow { title: Logic.text("Sonstiges", device.lang); onChanged: page.updateCosts(); onSubmitted: page.next() }
                        }
                        TextLabel {
                            id: sum
                            topMargin: ui.du(2)
                            multiline: true
                            textStyle.fontSize: FontSize.Medium
                            textStyle.fontWeight: FontWeight.W500
                        }
                    }

                    // 4: the suggested plan, a tap changes a share
                    Container {
                        visible: page.step == 4
                        horizontalAlignment: HorizontalAlignment.Fill
                        topPadding: ui.du(2)
                        BarList {
                            id: plan
                            space: 54
                            onTapped: page.editPocket(Logic.setupRows()[index].pocket)
                        }
                        TextLabel {
                            id: planNote
                            visible: text != ""
                            topMargin: ui.du(2)
                            multiline: true
                            textStyle.fontSize: FontSize.Medium
                        }
                    }

                    // 5: only in the middle of a month
                    Container {
                        visible: page.step == 5
                        horizontalAlignment: HorizontalAlignment.Fill
                        topPadding: ui.du(3)
                        TextField {
                            id: spent
                            textStyle.textAlign: device.rtl ? TextAlign.Right : TextAlign.Left
                            inputMode: TextFieldInputMode.NumbersAndPunctuation
                            textStyle.fontSize: FontSize.XLarge
                            input {
                                submitKey: SubmitKey.Done
                                onSubmitted: page.next()
                            }
                            onTextChanging: {
                                page.spentText = text;
                                page.updateSpent();
                            }
                        }
                        TextLabel {
                            id: rest
                            topMargin: ui.du(3)
                            multiline: true
                            textStyle.fontSize: FontSize.Large
                        }
                    }

                    // 6: the first result
                    Container {
                        visible: page.step == 6
                        horizontalAlignment: HorizontalAlignment.Fill
                        topPadding: ui.du(3)
                        TextLabel {
                            id: freeTitle
                            horizontalAlignment: HorizontalAlignment.Center
                            textStyle.fontSize: FontSize.Large
                            text: Logic.text("Heute frei", device.lang)
                        }
                        TextLabel {
                            id: free
                            horizontalAlignment: HorizontalAlignment.Center
                            textStyle.fontSize: FontSize.PointValue
                            textStyle.fontSizeValue: 20
                            textStyle.color: Color.create(Logic.color("ok", device.dark))
                        }
                        TextLabel {
                            id: result
                            topMargin: ui.du(1)
                            multiline: true
                            textStyle.fontSize: FontSize.Medium
                        }
                        FlatButton {
                            primary: true
                            topMargin: ui.du(3)
                            text: Logic.text("Erste Ausgabe buchen", device.lang)
                            onClicked: page.closed(true)
                        }
                        FlatButton {
                            id: pinButton
                            topMargin: ui.du(2)
                            text: Logic.text("PIN einrichten (freiwillig)", device.lang)
                            onClicked: page.choosePin()
                        }
                    }
                }
            }
        }
        Container {
            visible: page.step > 1 && page.step < 6
            horizontalAlignment: HorizontalAlignment.Fill
            leftPadding: ui.du(3)
            rightPadding: ui.du(3)
            topPadding: ui.du(2)
            bottomPadding: ui.du(3)
            FlatButton {
                low: true
                text: Logic.text("Später", device.lang)
                onClicked: page.go(Logic.setupNext(page.step))
            }
        }
    }

    attachedObjects: [
        LanguagePanel {
            id: languages
            onPicked: page.chooseLang(lang)
            onClosed: page.focusContent()
        },
        CurrencyPanel {
            id: currencies
            onChanged: {
                page.reached();
                page.refresh();
            }
        }
    ]
}
