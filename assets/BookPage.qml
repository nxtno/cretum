// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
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
    property alias categories: picker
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
        picker.start(category);
        update();
    }

    // after start(), for a wish that is bought now
    function prefill(amt, text) {
        amountText = amt;
        noteText = text;
        amount.text = amt;
        note.text = text;
        update();
    }

    function focusAmount() {
        if (!bookingId && amountText == "") {
            amount.requestFocus();
        } else {
            picker.takeFocus();
        }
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
        after.text = Logic.T("Danach heute frei: {0}", Logic.afterText(bookingId, amountText, category, day));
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
        title: page.bookingId ? Logic.text("Buchung ändern", device.lang) : Logic.text("Buchen", device.lang)
        dismissAction: ActionItem {
            title: Logic.text("Schließen", device.lang)
            onTriggered: page.cancelled()
        }
        acceptAction: ActionItem {
            title: Logic.text("Speichern", device.lang)
            onTriggered: page.save()
        }
    }

    // Everything fits on one screen. The page only scrolls with the finger and only if it has to,
    // so that swipes on the keyboard reach the categories.
    ScrollView {
        scrollRole: ScrollRole.None
        Container {
            horizontalAlignment: HorizontalAlignment.Fill
            topPadding: ui.du(2)
            bottomPadding: ui.du(1.5)

            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                leftPadding: ui.du(3)
                rightPadding: ui.du(3)
                TextField {
                    textStyle.textAlign: device.rtl ? TextAlign.Right : TextAlign.Left
                    id: amount
                    hintText: Logic.text("Betrag, z. B. 12,50", device.lang)
                    textStyle.fontSize: FontSize.XLarge
                    input {
                        submitKey: SubmitKey.Done
                        onSubmitted: picker.takeFocus()
                    }
                    onTextChanging: {
                        page.amountText = text;
                        page.update();
                    }
                }
                TextLabel {
                    id: hint
                    textStyle.fontSize: FontSize.Medium
                    visible: text != ""
                    multiline: true
                    textStyle.color: Color.create(Logic.color("bad", device.dark))
                }
                TextLabel {
                    id: after
                    visible: hint.text == ""
                    textStyle.fontSize: FontSize.Medium
                    textStyle.color: Color.create(Logic.color("muted", device.dark))
                }
            }
            CategoryPicker {
                id: picker
                topMargin: ui.du(1)
                onPicked: page.pick(value)
            }
            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                topMargin: ui.du(1.5)
                leftPadding: ui.du(3)
                rightPadding: ui.du(3)
                DateStepper {
                    id: stepper
                    onClosed: picker.takeFocus()
                    onMoved: page.moveDay(step)
                    onPicked: {
                        page.day = day;
                        page.update();
                    }
                }
                TextField {
                    textStyle.textAlign: device.rtl ? TextAlign.Right : TextAlign.Left
                    id: note
                    textStyle.fontSize: FontSize.Large
                    topMargin: ui.du(1.5)
                    hintText: Logic.text("Notiz (optional)", device.lang)
                    input.submitKey: SubmitKey.Done
                    onTextChanging: page.noteText = text
                }
                FlatButton {
                    visible: page.bookingId !== 0
                    topMargin: ui.du(1.5)
                    text: Logic.text("Löschen", device.lang)
                    danger: true
                    onClicked: page.removeBooking()
                }
            }
        }
    }
}
