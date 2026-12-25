// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// Search and filter for the list of bookings.
Page {
    id: page
    property string words
    property string pocket       // "" = all
    property int month: 0
    property int amount: 0       // index in Logic.AMOUNTS
    property alias period: periods.selectedIndex
    property alias order: orders.selectedIndex
    signal cancelled()
    signal changed()

    function start(f, ym) {
        month = ym;
        words = f.words;
        pocket = f.pocket;
        amount = f.amount;
        period = f.period;
        order = f.order;
        search.text = words;
        pockets.fill(Logic.filterPockets(), pocket == "" ? "Alle" : pocket);
        amounts.fill(Logic.AMOUNTS, Logic.AMOUNTS[amount]);
        count();
    }

    function focusSearch() {
        search.requestFocus();
    }

    function filter() {
        return Logic.makeFilter(words, pocket, amount, period, order);
    }

    function count() {
        hits.text = Logic.bookingList(month, filter()).info;
    }

    titleBar: TitleBar {
        title: Logic.text("Suche und Filter", device.lang)
        dismissAction: ActionItem {
            title: Logic.text("Schließen", device.lang)
            onTriggered: page.cancelled()
        }
        acceptAction: ActionItem {
            title: Logic.text("Anzeigen", device.lang)
            onTriggered: page.changed()
        }
    }

    ScrollView {
        Container {
            horizontalAlignment: HorizontalAlignment.Fill
            leftPadding: ui.du(3)
            rightPadding: ui.du(3)
            topPadding: ui.du(2)
            bottomPadding: ui.du(2)

            TextField {

                textStyle.textAlign: device.rtl ? TextAlign.Right : TextAlign.Left
                id: search
                hintText: Logic.text("Notiz, Kategorie oder Betrag", device.lang)
                textStyle.fontSize: FontSize.Large
                input {
                    submitKey: SubmitKey.Search
                    onSubmitted: page.changed()
                }
                onTextChanging: {
                    page.words = text;
                    page.count();
                }
            }
            TextLabel {
                id: hits
                textStyle.fontSize: FontSize.Small
                textStyle.color: Color.create(Logic.color("muted", device.dark))
            }
            SegmentedControl {
                id: periods
                topMargin: ui.du(1.5)
                horizontalAlignment: HorizontalAlignment.Fill
                onSelectedIndexChanged: page.count()
                Option { text: Logic.text("Monat", device.lang) }
                Option { text: Logic.text("Jahr", device.lang) }
                Option { text: Logic.text("Alles", device.lang) }
            }
            FilterTitle { text: Logic.text("Pocket", device.lang) }
            TileGrid {
                id: pockets
                compact: true
                columns: 4
                space: 24
                onPicked: {
                    page.pocket = value == "Alle" ? "" : value;
                    page.count();
                }
            }
            FilterTitle { text: Logic.text("Betrag", device.lang) }
            TileGrid {
                id: amounts
                compact: true
                columns: 5
                onPicked: {
                    page.amount = Logic.AMOUNTS.indexOf(value);
                    page.count();
                }
            }
            FilterTitle { text: Logic.text("Zuerst zeigen", device.lang) }
            SegmentedControl {
                id: orders
                horizontalAlignment: HorizontalAlignment.Fill
                Option { text: Logic.text("Neueste", device.lang) }
                Option { text: Logic.text("Älteste", device.lang) }
                Option { text: Logic.text("Höchste", device.lang) }
                Option { text: Logic.text("Kleinste", device.lang) }
            }
        }
    }
}
