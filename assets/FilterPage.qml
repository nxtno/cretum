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
        title: "Suche und Filter"
        dismissAction: ActionItem {
            title: "Abbrechen"
            onTriggered: page.cancelled()
        }
        acceptAction: ActionItem {
            title: "Anzeigen"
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
                id: search
                hintText: "Notiz, Kategorie oder Betrag"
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
            Label {
                id: hits
                textStyle.fontSize: FontSize.Small
                textStyle.color: Color.create(Logic.color("muted", device.dark))
            }
            SegmentedControl {
                id: periods
                topMargin: ui.du(1.5)
                horizontalAlignment: HorizontalAlignment.Fill
                onSelectedIndexChanged: page.count()
                Option { text: "Monat" }
                Option { text: "Jahr" }
                Option { text: "Alles" }
            }
            FilterTitle { text: "Pocket" }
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
            FilterTitle { text: "Betrag" }
            TileGrid {
                id: amounts
                compact: true
                columns: 5
                onPicked: {
                    page.amount = Logic.AMOUNTS.indexOf(value);
                    page.count();
                }
            }
            FilterTitle { text: "Zuerst zeigen" }
            SegmentedControl {
                id: orders
                horizontalAlignment: HorizontalAlignment.Fill
                Option { text: "Neueste" }
                Option { text: "Älteste" }
                Option { text: "Höchste" }
                Option { text: "Kleinste" }
            }
        }
    }
}
