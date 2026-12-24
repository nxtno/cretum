import bb.cascades 1.3
import "logic.js" as Logic

Page {
    id: page
    property int bookingId: 0
    property int day: 0
    property string category
    property bool all: false
    // text of the fields while typing (their own text property is only updated on Enter or focus loss)
    property string amountText
    property string noteText
    property alias message: hint.text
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
        all = false;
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
        grid.fill(Logic.catNames(all, category), category);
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
        picker.show(Logic.dayLabel(day), day < Logic.todayKey());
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
                visible: text != ""
                multiline: true
                textStyle.color: Color.create("#C33B32")
            }
            Label {
                id: after
                textStyle.base: SystemDefaults.TextStyles.SmallText
                textStyle.color: Color.create("#6B6B6B")
            }
            TileGrid {
                id: grid
                onPicked: page.pick(value)
            }
            Button {
                text: page.all ? "Weniger zeigen" : "Alle Kategorien"
                horizontalAlignment: HorizontalAlignment.Fill
                onClicked: {
                    page.all = !page.all;
                    page.buildTiles();
                }
            }
            DayPicker {
                id: picker
                onMoved: page.moveDay(days)
            }
            TextField {
                id: note
                topMargin: ui.du(2)
                hintText: "Notiz (optional)"
                input.submitKey: SubmitKey.Done
                onTextChanging: page.noteText = text
            }
            Button {
                visible: page.bookingId !== 0
                topMargin: ui.du(3)
                text: "Löschen"
                color: Color.create("#C33B32")
                horizontalAlignment: HorizontalAlignment.Fill
                onClicked: page.removeBooking()
            }
        }
    }
}
