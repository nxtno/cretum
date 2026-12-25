// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// One wish. When its waiting time is over, the decision is the first thing on the page.
Page {
    id: page
    property int wishId: 0
    property int day: 0
    property string nameText
    property string priceText
    property alias status: state.selectedIndex
    property alias message: hint.text
    property alias canBuy: buyButton.visible
    signal cancelled()
    signal changed()
    signal buy()

    // id 0 = new
    function start(id) {
        var w = Logic.wishForm(id);
        wishId = w.id;
        day = w.day;
        nameText = w.name;
        priceText = w.price;
        name.text = w.name;
        price.text = w.price;
        status = w.status;
        question.text = w.question;
        decision.visible = w.question != "";
        buyButton.visible = w.canBuy;
        message = "";
        update();
    }

    function focusName() {
        if (!wishId) {
            name.requestFocus();
        }
    }

    function update() {
        stepper.show(Logic.dayLabel(day), Logic.text("Eingetragen am", device.lang), day < Logic.todayKey(), day);
        info.text = Logic.wishInfoText(day, priceText);
    }

    function save() {
        finish(Logic.saveWish(wishId, nameText, priceText, day, status));
    }

    // Keeps what was typed, then the booking opens above this page.
    function startBuying() {
        var error = Logic.saveWish(wishId, nameText, priceText, day, status);
        if (error) {
            message = error;
        } else {
            buy();
        }
    }

    function finish(error) {
        if (error) {
            message = error;
        } else {
            changed();
        }
    }

    titleBar: TitleBar {
        title: page.wishId ? Logic.text("Wunsch ändern", device.lang) : Logic.text("Neuer Wunsch", device.lang)
        dismissAction: ActionItem {
            title: Logic.text("Schließen", device.lang)
            onTriggered: page.cancelled()
        }
        acceptAction: ActionItem {
            title: Logic.text("Speichern", device.lang)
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

            TextLabel {
                id: hint
                textStyle.fontSize: FontSize.Large
                visible: text != ""
                multiline: true
                textStyle.color: Color.create(Logic.color("bad", device.dark))
            }
            Container {
                id: decision
                horizontalAlignment: HorizontalAlignment.Fill
                bottomMargin: ui.du(3)
                TextLabel {
                    id: question
                    multiline: true
                    textStyle.fontSize: FontSize.Large
                }
                Container {
                    horizontalAlignment: HorizontalAlignment.Fill
                    topMargin: ui.du(2)
                    layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
                    FlatButton {
                        id: buyButton
                        text: Logic.text("Kaufen und buchen", device.lang)
                        primary: true
                        rightMargin: device.rtl ? 0 : ui.du(1.5)
                        leftMargin: device.rtl ? ui.du(1.5) : 0
                        layoutProperties: StackLayoutProperties { spaceQuota: 1 }
                        onClicked: page.startBuying()
                    }
                    FlatButton {
                        text: Logic.text("Streichen", device.lang)
                        layoutProperties: StackLayoutProperties { spaceQuota: 1 }
                        onClicked: page.finish(Logic.saveWish(page.wishId, page.nameText, page.priceText, page.day, 3))
                    }
                }
            }
            TextField {
                textStyle.textAlign: device.rtl ? TextAlign.Right : TextAlign.Left
                id: name
                topMargin: ui.du(3)
                hintText: Logic.text("Wunsch, z. B. Kopfhörer", device.lang)
                textStyle.fontSize: FontSize.Large
                input {
                    submitKey: SubmitKey.Next
                    onSubmitted: price.requestFocus()
                }
                onTextChanging: page.nameText = text
            }
            TextField {
                textStyle.textAlign: device.rtl ? TextAlign.Right : TextAlign.Left
                id: price
                topMargin: ui.du(2)
                hintText: Logic.text("Preis", device.lang)
                textStyle.fontSize: FontSize.Large
                input.submitKey: SubmitKey.Done
                onTextChanging: {
                    page.priceText = text;
                    page.update();
                }
            }
            TextLabel {
                id: info
                multiline: true
                textStyle.fontSize: FontSize.Small
                textStyle.color: Color.create(Logic.color("muted", device.dark))
            }
            DateStepper {
                id: stepper
                topMargin: ui.du(2)
                onMoved: {
                    page.day = Logic.shiftDay(page.day, step);
                    page.update();
                }
                onPicked: {
                    page.day = day;
                    page.update();
                }
            }
            SegmentedControl {
                id: state
                topMargin: ui.du(2)
                horizontalAlignment: HorizontalAlignment.Fill
                Option { text: Logic.text("Wartet", device.lang) }
                Option { text: Logic.text("Kaufen", device.lang) }
                Option { text: Logic.text("Gekauft", device.lang) }
                Option { text: Logic.text("Gestrichen", device.lang) }
            }
            FlatButton {
                visible: page.wishId !== 0
                topMargin: ui.du(3)
                text: Logic.text("Löschen", device.lang)
                danger: true
                onClicked: page.finish(Logic.deleteWish(page.wishId))
            }
        }
    }
}
