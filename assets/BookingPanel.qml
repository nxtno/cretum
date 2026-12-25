// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// One booking in the black panel, opened by a long press: change it, or delete it in the lower corner.
SidePanel {
    id: dialog
    property int bookingId: 0
    property bool editing: false      // change was chosen, the form follows when the panel is gone
    property alias message: hint.text
    signal removed()

    function show(id) {
        var b = Logic.findBooking(id);
        if (!b || showing) {
            return;
        }
        reset();
        bookingId = id;
        editing = false;
        message = "";
        category.text = Logic.T(b.cat);
        amount.text = Logic.eur(b.amt);
        date.text = Logic.dayLabel(b.d);
        note.text = b.note || "";
        start();
    }

    function change() {
        if (still()) {
            editing = true;
            leave();
        }
    }

    function remove() {
        if (still()) {
            message = Logic.deleteBooking(bookingId);
            if (message == "") {
                removed();
                leave();
            }
        }
    }

    body: Container {
        horizontalAlignment: HorizontalAlignment.Fill
        verticalAlignment: VerticalAlignment.Fill
        layout: DockLayout {}
        Container {
            horizontalAlignment: HorizontalAlignment.Fill
            verticalAlignment: VerticalAlignment.Top
            topPadding: ui.du(4)
            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                leftPadding: ui.du(1.5)
                rightPadding: ui.du(1.5)
                bottomPadding: ui.du(3)
                TextLabel {
                    id: category
                    bottomMargin: 0
                    textStyle.fontSize: FontSize.Medium
                    textStyle.color: Color.create("#FFFFFF")
                }
                TextLabel {
                    id: amount
                    topMargin: 0
                    bottomMargin: ui.du(1)
                    textStyle.fontSize: FontSize.XXLarge
                    textStyle.fontWeight: FontWeight.W300
                    textStyle.color: Color.create("#FFFFFF")
                }
                TextLabel {
                    id: date
                    textStyle.fontSize: FontSize.Small
                    textStyle.color: Color.create(Logic.color("onPanel", device.dark))
                }
                TextLabel {
                    id: note
                    visible: text != ""
                    multiline: true
                    textStyle.fontSize: FontSize.Small
                    textStyle.color: Color.create(Logic.color("onPanel", device.dark))
                }
                TextLabel {
                    id: hint
                    visible: text != ""
                    multiline: true
                    topMargin: ui.du(2)
                    textStyle.fontSize: FontSize.Medium
                    textStyle.color: Color.create(Logic.color("bad", true))    // the panel is always dark
                }
            }
            PanelAction {
                horizontalAlignment: device.rtl ? HorizontalAlignment.Right : HorizontalAlignment.Left
                image: "asset:///images/ic_edit.png"
                text: Logic.text("Ändern", device.lang)
                onTapped: dialog.change()
            }
        }
        PanelAction {
            horizontalAlignment: HorizontalAlignment.Right
            verticalAlignment: VerticalAlignment.Bottom
            image: "asset:///images/ic_delete.png"
            text: Logic.text("Löschen", device.lang)
            onTapped: dialog.remove()
        }
    }
}
