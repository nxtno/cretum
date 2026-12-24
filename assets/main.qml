import bb.cascades 1.3
import "logic.js" as Logic
import "reference.js" as Reference

NavigationPane {
    id: nav

    Page {
        id: testPage
        titleBar: TitleBar { title: "Kakeibo Test" }

        function rows() { return [logicRow, privateRow, restartRow, sharedRow, inputRow]; }

        function setResult(row, ok, detail) {
            row.result = ok ? 1 : 2;
            row.detail = detail;
            var code = "", all = rows();
            for (var i = 0; i < all.length; i++) {
                code += all[i].result == 1 ? "1" : (all[i].result == 2 ? "0" : "-");
            }
            codeLabel.text = "Code: " + code;
        }

        function runTests() {
            // 1 calculation of the existing app
            try {
                Logic.setState(Reference.STATE, Reference.TODAY);
                var got = Logic.summary();
                setResult(logicRow, got == Reference.EXPECTED,
                          got == Reference.EXPECTED ? "14 Werte wie in der jetzigen App" : got);
            } catch (e) {
                setResult(logicRow, false, "" + e);
            }

            // 2 private storage, with umlauts
            var text = "äöüß € " + new Date().getTime();
            var ok = storage.save("private", "test.json", text) && storage.load("private", "test.json") == text;
            setResult(privateRow, ok, ok ? "äöüß € gespeichert und gelesen" : storage.folder("private"));

            // 3 counts app starts, so data must survive closing the app
            var starts = (parseInt(storage.load("private", "starts.txt"), 10) || 0) + 1;
            var saved = storage.save("private", "starts.txt", "" + starts);
            if (!saved) {
                setResult(restartRow, false, "Zähler nicht gespeichert");
            } else if (starts > 1) {
                setResult(restartRow, true, "Start Nummer " + starts);
            } else {
                restartRow.detail = "App ganz schließen und neu öffnen";
            }

            // 4 shared folder of the Android app
            var name = "kakeibo-nativ-test.txt";
            var shared = storage.save("shared", name, text) && storage.load("shared", name) == text;
            storage.remove("shared", name);
            setResult(sharedRow, shared, shared ? storage.backups().length + " Sicherungen gefunden" : "Kein Zugriff auf documents/Kakeibo-Kompass");
        }

        onCreationCompleted: runTests()

        ScrollView {
            Container {
                leftPadding: 30
                rightPadding: 30
                topPadding: 20
                bottomPadding: 30

                Label {
                    id: codeLabel
                    text: "Code: -----"
                    textStyle.base: SystemDefaults.TextStyles.BigText
                }
                ResultRow { id: logicRow; title: "1 Rechenlogik" }
                ResultRow { id: privateRow; title: "2 Speichern" }
                ResultRow { id: restartRow; title: "3 Neustart" }
                ResultRow { id: sharedRow; title: "4 Sicherungsordner" }
                ResultRow { id: inputRow; title: "5 Betrag eingeben"; detail: "Tippe 12,50 oder 12.50 und dann Enter" }
                TextField {
                    id: amount
                    hintText: "Betrag"
                    inputMode: TextFieldInputMode.Text
                    input.submitKey: SubmitKey.Done
                    input.onSubmitted: {
                        var value = parseFloat(amount.text.replace(/\s/g, "").replace(",", "."));
                        testPage.setResult(inputRow, value == 12.5, "Gelesen: " + amount.text);
                    }
                }
            }
        }

        actions: [
            ActionItem {
                title: "Buchen"
                ActionBar.placement: ActionBarPlacement.Signature
                onTriggered: nav.push(sheetPage.createObject())
            },
            ActionItem {
                title: "Nochmal testen"
                ActionBar.placement: ActionBarPlacement.InOverflow
                onTriggered: testPage.runTests()
            }
        ]
    }

    attachedObjects: [
        ComponentDefinition {
            id: sheetPage
            Page {
                titleBar: TitleBar { title: "Buchen" }
                Container {
                    leftPadding: 30
                    rightPadding: 30
                    topPadding: 30
                    Label { text: "Zweite Seite. Unten links geht es zurück."; multiline: true }
                }
            }
        }
    ]
    onPopTransitionEnded: page.destroy()
}
