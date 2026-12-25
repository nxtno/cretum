// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import bb.system 1.2
import "logic.js" as Logic

// The Sunday routine: six steps in one sheet. The fifth is left out when there is nothing to rate.
Page {
    id: page
    property int step: 1
    property bool rating: false      // step 5 has something to rate
    property int emptyDay: 0
    property alias joyRows: joyList
    property alias dialog: dayDialog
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
        rating = Logic.ratings().length > 0;
        step = n == 5 && !rating ? (step > n ? 4 : 6) : n;
        hint.text = "";
        // the suggestion follows the income from step 2, unless it was changed by hand
        if (step == 6 && goalText == suggestedGoal) {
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
            days.fill(d.rows, d.empty);
            daysText.text = d.text;
            daysText.textStyle.color = Color.create(d.color);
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
        } else if (step == 5) {
            d = Logic.ratings();
            for (var i = 0; i < joyList.count(); i++) {
                if (i < d.length) {
                    joyList.at(i).show(d[i]);
                } else {
                    joyList.at(i).key = 0;
                }
            }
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
        if (step == 6) {
            finished();
        } else {
            show(step + 1);
        }
    }

    function rateBooking(id, answer) {
        Logic.rate(id, answer);
        changed();
    }

    function openDay(day) {
        if (Logic.dayHasBookings(day)) {
            bookDay(day);
            return;
        }
        emptyDay = day;
        dayDialog.title = Logic.dayLabel(day);
        dayDialog.customButton.label = Logic.state.noSpend[day] ? Logic.text("Markierung löschen", device.lang) : Logic.text("Nichts ausgegeben", device.lang);
        dayDialog.show();
    }

    titleBar: TitleBar {
        title: Logic.text("Schritt {0} von {1}", device.lang).replace("{0}", page.step == 6 && !page.rating ? 5 : page.step).replace("{1}", page.rating ? 6 : 5)
        dismissAction: ActionItem {
            title: page.step == 1 ? Logic.text("Schließen", device.lang) : Logic.text("Zurück", device.lang)
            onTriggered: {
                if (page.step == 1) {
                    page.cancelled();
                } else {
                    page.show(page.step - 1);
                }
            }
        }
        acceptAction: ActionItem {
            title: page.step == 6 ? Logic.text("Fertig", device.lang) : Logic.text("Weiter", device.lang)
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

            TextLabel {
                text: Logic.text(Logic.STEPS[page.step - 1], device.lang)
                textStyle.fontSize: FontSize.Large
                textStyle.fontWeight: FontWeight.W500
            }
            TextLabel {
                id: hint
                textStyle.fontSize: FontSize.Medium
                visible: text != ""
                multiline: true
                textStyle.color: Color.create(Logic.color("bad", device.dark))
            }

            Container {
                visible: page.step == 1
                horizontalAlignment: HorizontalAlignment.Fill
                TextLabel { id: daysText; textStyle.fontSize: FontSize.Medium; multiline: true }
                WeekGrid {
                    id: days
                    onTapped: page.openDay(key)
                    onFillEmpty: {
                        Logic.fillNoSpend();
                        page.changed();
                    }
                }
            }

            Container {
                visible: page.step == 2
                horizontalAlignment: HorizontalAlignment.Fill
                TextLabel {
                    textStyle.fontSize: FontSize.Medium
                    multiline: true
                    text: Logic.text("Ist das Gehalt da? Gab es Extras wie Bonus, Erstattung oder Verkauf?", device.lang)
                    textStyle.color: Color.create(Logic.color("muted", device.dark))
                }
                RowList { id: incomeHead }
                TextLabel { id: incomeText; textStyle.fontSize: FontSize.Medium; visible: text != ""; multiline: true; textStyle.color: Color.create(Logic.color("muted", device.dark)) }
                FlatButton {
                    text: Logic.text("Einnahme eintragen", device.lang)
                    onClicked: page.editIncome(0)
                }
                RowList { id: incomes; onTapped: page.editIncome(key) }
            }

            Container {
                visible: page.step == 3
                horizontalAlignment: HorizontalAlignment.Fill
                TextLabel {
                    textStyle.fontSize: FontSize.Medium
                    multiline: true
                    text: Logic.text("Schau in die Bank-App und tippe den Kontostand des Hauptkontos ein.", device.lang)
                    textStyle.color: Color.create(Logic.color("muted", device.dark))
                }
                TextLabel { id: balanceLast; textStyle.fontSize: FontSize.Medium; multiline: true }
                TextField {
                    textStyle.textAlign: device.rtl ? TextAlign.Right : TextAlign.Left
                    id: balance
                    hintText: Logic.text("Kontostand, z. B. 512,30", device.lang)
                    textStyle.fontSize: FontSize.XLarge
                    input.submitKey: SubmitKey.Done
                    onTextChanging: page.balanceText = text
                }
                TextLabel {
                    text: Logic.text("Wird mit „Weiter“ gespeichert.", device.lang)
                    textStyle.fontSize: FontSize.Small
                    textStyle.color: Color.create(Logic.color("muted", device.dark))
                }
                RowList { id: available }
            }

            Container {
                visible: page.step == 4
                horizontalAlignment: HorizontalAlignment.Fill
                RowList { id: weekSums }
                SectionTitle { title: Logic.text("Status", device.lang) }
                RowList { id: weekStatus }
                SectionTitle { title: Logic.text("Wofür ging das Geld diese Woche?", device.lang) }
                RowList { id: weekPillars }
            }

            Container {
                visible: page.step == 5
                horizontalAlignment: HorizontalAlignment.Fill
                TextLabel {
                    textStyle.fontSize: FontSize.Medium
                    multiline: true
                    text: Logic.text("Deine größten Alltags-Ausgaben der Woche. Antworte ehrlich oder tippe einfach auf „Weiter“.", device.lang)
                    textStyle.color: Color.create(Logic.color("muted", device.dark))
                }
                Container {
                    id: joyList
                    horizontalAlignment: HorizontalAlignment.Fill
                    topMargin: ui.du(2)
                    JoyRow { onRated: page.rateBooking(key, answer) }
                    JoyRow { onRated: page.rateBooking(key, answer) }
                    JoyRow { onRated: page.rateBooking(key, answer) }
                    JoyRow { onRated: page.rateBooking(key, answer) }
                    JoyRow { onRated: page.rateBooking(key, answer) }
                }
            }

            Container {
                visible: page.step == 6
                horizontalAlignment: HorizontalAlignment.Fill
                SectionTitle { title: Logic.text("1. Wie viel Geld habe ich?", device.lang) }
                RowList { id: have }
                SectionTitle { title: Logic.text("2. Wie viel möchte ich sparen?", device.lang) }
                TextField {
                    textStyle.textAlign: device.rtl ? TextAlign.Right : TextAlign.Left
                    id: goal
                    textStyle.fontSize: FontSize.Medium
                    hintText: Logic.text("Sparziel im Monat", device.lang)
                    input.submitKey: SubmitKey.Done
                    onTextChanging: page.goalText = text
                }
                RowList { id: saved }
                SectionTitle { title: Logic.text("3. Wie viel gebe ich aus?", device.lang) }
                RowList { id: spent }
                SectionTitle { title: Logic.text("4. Wie kann ich mich verbessern?", device.lang) }
                RowList { id: better }
                TextField {
                    textStyle.textAlign: device.rtl ? TextAlign.Right : TextAlign.Left
                    id: vorsatz
                    textStyle.fontSize: FontSize.Medium
                    topMargin: ui.du(1)
                    hintText: Logic.text("Vorsatz für die nächste Woche", device.lang)
                    input.submitKey: SubmitKey.Done
                    onTextChanging: page.vorsatzText = text
                }
            }
        }
    }

    attachedObjects: [
        SystemDialog {
            id: dayDialog
            body: Logic.text("An diesem Tag ist noch nichts gebucht.", device.lang)
            confirmButton.label: Logic.text("Buchen", device.lang)
            cancelButton.label: Logic.text("Schließen", device.lang)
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
