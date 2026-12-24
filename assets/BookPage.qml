import bb.cascades 1.3
import "logic.js" as Logic

Page {
    id: page
    property int bookingId: 0
    property int day: 0
    property string category
    // text of the fields while typing (their own text property is only updated on Enter or focus loss)
    property string amountText
    property string noteText
    property alias message: hint.text
    property alias categories: categoryPage
    property alias dates: stepper
    signal cancelled()
    signal changed()

    // id 0 = new booking on that day (day 0 = today)
    function start(id, dayKey) {
        var b = id ? Logic.findBooking(id) : null;
        bookingId = b ? id : 0;
        day = b ? b.d : (dayKey || Logic.todayKey());
        category = b ? b.cat : "";
        amountText = b ? Logic.amountText(b.amt) : "";
        noteText = b && b.note ? b.note : "";
        amount.text = amountText;
        note.text = noteText;
        message = "";
        buildTiles();
        update();
    }

    function focusAmount() {
        if (!bookingId) {
            amount.requestFocus();
        }
    }

    function buildTiles() {
        grid.fill(Logic.catNames(category), category);
    }

    function pick(name) {
        category = name;
        message = "";
        update();
    }

    function moveDay(n) {
        day = Logic.shiftDay(day, n);
        update();
    }

    function update() {
        stepper.show(Logic.dayLabel(day), "", day < Logic.todayKey(), day);
        after.text = "Danach heute frei: " + Logic.afterText(bookingId, amountText, category, day);
    }

    function save() {
        var error = Logic.saveBooking(bookingId, amountText, category, noteText, day);
        if (error) {
            message = error;
        } else {
            changed();
        }
    }

    function removeBooking() {
        var error = Logic.deleteBooking(bookingId);
        if (error) {
            message = error;
        } else {
            changed();
        }
    }

    titleBar: TitleBar {
        title: page.bookingId ? "Buchung ändern" : "Buchen"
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

            TextField {
                id: amount
                hintText: "Betrag, z. B. 12,50"
                textStyle.fontSize: FontSize.XLarge
                input.submitKey: SubmitKey.Done
                onTextChanging: {
                    page.amountText = text;
                    page.update();
                }
            }
            Label {
                id: hint
                textStyle.fontSize: FontSize.Large
                visible: text != ""
                multiline: true
                textStyle.color: Color.create(Logic.COLORS.bad)
            }
            Label {
                id: after
                textStyle.fontSize: FontSize.Medium
                textStyle.color: Color.create(Logic.COLORS.muted)
            }
            TileGrid {
                id: grid
                topMargin: ui.du(2)
                onPicked: page.pick(value)
            }
            FlatButton {
                topMargin: ui.du(1.5)
                text: "Alle Kategorien"
                onClicked: {
                    categoryPage.start(page.category);
                    categorySheet.open();
                }
            }
            DateStepper {
                id: stepper
                topMargin: ui.du(3)
                onMoved: page.moveDay(step)
                onPicked: {
                    page.day = day;
                    page.update();
                }
            }
            TextField {
                id: note
                textStyle.fontSize: FontSize.Large
                topMargin: ui.du(3)
                hintText: "Notiz (optional)"
                input.submitKey: SubmitKey.Done
                onTextChanging: page.noteText = text
            }
            FlatButton {
                visible: page.bookingId !== 0
                topMargin: ui.du(3)
                text: "Löschen"
                danger: true
                onClicked: page.removeBooking()
            }
        }
    }

    attachedObjects: [
        Sheet {
            id: categorySheet
            peekEnabled: false
            onOpened: categoryPage.focusContent()
            content: CategoryPage {
                id: categoryPage
                onCancelled: categorySheet.close()
                onPicked: {
                    page.pick(value);
                    page.buildTiles();
                    categorySheet.close();
                }
            }
        }
    ]
}
