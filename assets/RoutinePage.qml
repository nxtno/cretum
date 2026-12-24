import bb.cascades 1.3
import bb.system 1.2
import "logic.js" as Logic

// The Sunday routine: five steps in one sheet.
Page {
    id: page
    property int step: 1
    property int emptyDay: 0
    property string balanceText
    property string goalText
    property string suggestedGoal
    property string vorsatzText
    signal cancelled()
    signal changed()
    signal finished()
    signal bookDay(int day)
    signal editIncome(int incomeId)

    function start() {
        balance.text = "";
        balanceText = "";
        goalText = suggestedGoal = "";
        vorsatzText = Logic.stepQuestions().vorsatz;
        vorsatz.text = vorsatzText;
        show(1);
    }

    function show(n) {
        step = n;
        hint.text = "";
        // the suggestion follows the income from step 2, unless it was changed by hand
        if (n == 5 && goalText == suggestedGoal) {
            goalText = suggestedGoal = Logic.stepQuestions().goal;
            goal.text = goalText;
        }
        refresh();
        scroller.scrollToPoint(0, 0, ScrollAnimation.None);
    }

    function refresh() {
        var d;
        if (step == 1) {
            d = Logic.stepReceipts();
            days.fill(d.rows);
            daysText.text = d.text;
            daysText.textStyle.color = Color.create(d.color);
            noneButton.visible = d.empty > 0;
        } else if (step == 2) {
            d = Logic.stepIncome();
            incomeHead.fill(d.head);
            incomes.fill(d.rows);
            incomeText.text = d.text;
        } else if (step == 3) {
            d = Logic.stepBalance();
            balanceLast.text = d.text;
            balanceLast.textStyle.color = Color.create(d.color);
            available.fill(d.rows);
        } else if (step == 4) {
            d = Logic.stepWeek();
            weekSums.fill(d.sums);
            weekStatus.fill(d.status);
            weekPillars.fill(d.pillars);
        } else {
            d = Logic.stepQuestions();
            have.fill(d.have);
            saved.fill(d.saved);
            spent.fill(d.spent);
            better.fill(d.better);
        }
    }

    function next() {
        if (step == 3 && balanceText != "") {
            var error = Logic.saveBalance(balanceText);
            if (error) {
                hint.text = error;
                return;
            }
            balance.text = "";
            balanceText = "";
            changed();
        }
        if (step == 5) {
            finished();
        } else {
            show(step + 1);
        }
    }

    function openDay(day) {
        if (Logic.dayHasBookings(day)) {
            bookDay(day);
            return;
        }
        emptyDay = day;
        dayDialog.title = Logic.dayLabel(day);
        dayDialog.confirmButton.label = "Buchen";
        dayDialog.customButton.label = Logic.state.noSpend[day] ? "Markierung löschen" : "Nichts ausgegeben";
        dayDialog.show();
    }

    titleBar: TitleBar {
        title: "Schritt " + page.step + " von 5"
        dismissAction: ActionItem {
            title: page.step == 1 ? "Abbrechen" : "Zurück"
            onTriggered: {
                if (page.step == 1) {
                    page.cancelled();
                } else {
                    page.show(page.step - 1);
                }
            }
        }
        acceptAction: ActionItem {
            title: page.step == 5 ? "Fertig" : "Weiter"
            onTriggered: page.next()
        }
    }

    ScrollView {
        id: scroller
        Container {
            horizontalAlignment: HorizontalAlignment.Fill
            leftPadding: ui.du(3)
            rightPadding: ui.du(3)
            topPadding: ui.du(2)
            bottomPadding: ui.du(4)

            Label {
                text: Logic.STEPS[page.step - 1]
                textStyle.base: SystemDefaults.TextStyles.TitleText
                textStyle.fontWeight: FontWeight.Bold
            }
            Label {
                id: hint
                visible: text != ""
                multiline: true
                textStyle.color: Color.create("#C33B32")
            }

            Container {
                visible: page.step == 1
                horizontalAlignment: HorizontalAlignment.Fill
                Label { id: daysText; multiline: true }
                RowList { id: days; onTapped: page.openDay(key) }
                Button {
                    id: noneButton
                    topMargin: ui.du(2)
                    text: "Leere Tage: nichts ausgegeben"
                    horizontalAlignment: HorizontalAlignment.Fill
                    onClicked: {
                        Logic.fillNoSpend();
                        page.changed();
                    }
                }
            }

            Container {
                visible: page.step == 2
                horizontalAlignment: HorizontalAlignment.Fill
                Label {
                    multiline: true
                    text: "Ist das Gehalt da? Gab es Extras wie Bonus, Erstattung oder Verkauf?"
                    textStyle.color: Color.create("#6B6B6B")
                }
                RowList { id: incomeHead }
                Label { id: incomeText; visible: text != ""; multiline: true; textStyle.color: Color.create("#6B6B6B") }
                Button {
                    text: "Einnahme eintragen"
                    horizontalAlignment: HorizontalAlignment.Fill
                    onClicked: page.editIncome(0)
                }
                RowList { id: incomes; onTapped: page.editIncome(key) }
            }

            Container {
                visible: page.step == 3
                horizontalAlignment: HorizontalAlignment.Fill
                Label {
                    multiline: true
                    text: "Schau in die Bank-App und tippe den Kontostand des Hauptkontos ein."
                    textStyle.color: Color.create("#6B6B6B")
                }
                Label { id: balanceLast; multiline: true }
                TextField {
                    id: balance
                    hintText: "Kontostand, z. B. 512,30"
                    textStyle.fontSize: FontSize.XLarge
                    input.submitKey: SubmitKey.Done
                    onTextChanging: page.balanceText = text
                }
                Label {
                    text: "Wird mit „Weiter“ gespeichert."
                    textStyle.base: SystemDefaults.TextStyles.SmallText
                    textStyle.color: Color.create("#6B6B6B")
                }
                RowList { id: available }
            }

            Container {
                visible: page.step == 4
                horizontalAlignment: HorizontalAlignment.Fill
                RowList { id: weekSums }
                Header { title: "Status"; topMargin: ui.du(2) }
                RowList { id: weekStatus }
                Header { title: "Wofür ging das Geld diese Woche?"; topMargin: ui.du(2) }
                RowList { id: weekPillars }
            }

            Container {
                visible: page.step == 5
                horizontalAlignment: HorizontalAlignment.Fill
                Header { title: "1. Wie viel Geld habe ich?" }
                RowList { id: have }
                Header { title: "2. Wie viel möchte ich sparen?"; topMargin: ui.du(2) }
                TextField {
                    id: goal
                    hintText: "Sparziel im Monat"
                    input.submitKey: SubmitKey.Done
                    onTextChanging: page.goalText = text
                }
                RowList { id: saved }
                Header { title: "3. Wie viel gebe ich aus?"; topMargin: ui.du(2) }
                RowList { id: spent }
                Header { title: "4. Wie kann ich mich verbessern?"; topMargin: ui.du(2) }
                RowList { id: better }
                TextField {
                    id: vorsatz
                    topMargin: ui.du(1)
                    hintText: "Vorsatz für die nächste Woche"
                    input.submitKey: SubmitKey.Done
                    onTextChanging: page.vorsatzText = text
                }
            }
        }
    }

    attachedObjects: [
        SystemDialog {
            id: dayDialog
            body: "An diesem Tag ist noch nichts gebucht."
            cancelButton.label: "Abbrechen"
            onFinished: {
                if (value == SystemUiResult.ConfirmButtonSelection) {
                    page.bookDay(page.emptyDay);
                } else if (value == SystemUiResult.CustomButtonSelection) {
                    Logic.toggleNoSpend(page.emptyDay);
                    page.changed();
                }
            }
        }
    ]
}
