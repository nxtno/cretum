// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// New category, or name, Pocket and visibility of an existing one.
Page {
    id: page
    property string category        // "" = new
    property string nameText
    property string pocket
    property bool own: true         // the built-in ones keep their Pocket
    property alias artIndex: art.selectedIndex
    property alias shown: visibleRow.checked
    property alias message: hint.text
    signal cancelled()
    signal changed()

    function start(name) {
        var c = Logic.categoryForm(name);
        category = name;
        own = c.own;
        nameText = c.name;
        nameField.text = c.name;
        artIndex = c.art;
        shown = c.shown;
        pockets.fill(Logic.categoryPockets(), c.pocket);
        choose(c.pocket);
        message = "";
    }

    function choose(name) {
        pocket = name;
        artBox.visible = own && Logic.hasArt(name);
    }

    function focusName() {
        if (category == "") {
            nameField.requestFocus();
        }
    }

    function save() {
        finish(Logic.saveCategory(category, nameText, pocket, artIndex, shown));
    }

    function finish(error) {
        if (error) {
            message = error;
        } else {
            changed();
        }
    }

    titleBar: TitleBar {
        title: page.category == "" ? Logic.text("Neue Kategorie", device.lang) : Logic.text("Kategorie ändern", device.lang)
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
            TextField {
                textStyle.textAlign: device.rtl ? TextAlign.Right : TextAlign.Left
                id: nameField
                hintText: Logic.text("Name, z. B. Haustier", device.lang)
                textStyle.fontSize: FontSize.Large
                input.submitKey: SubmitKey.Done
                onTextChanging: page.nameText = text
            }
            ToggleRow {
                id: visibleRow
                text: Logic.text("Beim Buchen anzeigen", device.lang)
            }
            Container {
                visible: page.own
                horizontalAlignment: HorizontalAlignment.Fill
                SectionTitle { title: Logic.text("Zählt zum Pocket", device.lang); topPadding: ui.du(3) }
                TileGrid {
                    id: pockets
                    compact: true
                    space: 36
                    onPicked: page.choose(value)
                }
            }
            Container {
                id: artBox
                horizontalAlignment: HorizontalAlignment.Fill
                SectionTitle { title: Logic.text("Art der Ausgabe", device.lang); topPadding: ui.du(3) }
                SegmentedControl {
                    id: art
                    horizontalAlignment: HorizontalAlignment.Fill
                    Option { text: Logic.text("Notwendig", device.lang) }
                    Option { text: Logic.text("Wunsch", device.lang) }
                    Option { text: Logic.text("Kultur", device.lang) }
                    Option { text: Logic.text("Unerwartet", device.lang) }
                }
            }
            FlatButton {
                visible: page.own && page.category != ""
                topMargin: ui.du(3)
                text: Logic.text("Löschen", device.lang)
                danger: true
                onClicked: page.finish(Logic.deleteCategory(page.category))
            }
        }
    }
}
