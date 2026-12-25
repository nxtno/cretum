// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import bb.system 1.2
import "logic.js" as Logic

// New Pocket, or the shares of an existing one. Like a transfer at a bank: the chosen source gives or gets the
// difference, so the sum always stays at 100 %.
Page {
    id: page
    property string pocket          // "" = new
    property string nameText
    property string shareText
    property string extraText
    property string source          // the other Pocket
    property string result          // name after saving, "" when deleted
    property bool own: true         // the six standard Pockets keep their name
    property bool deleting: false   // the question is open, the transfer shows the way back
    property alias message: hint.text
    property alias sources: sourceTiles
    property alias netTransfer: netRow
    property alias question: deleteDialog
    signal cancelled()
    signal changed()

    function start(name) {
        var p = Logic.pocketForm(name);
        pocket = name;
        own = p.own;
        nameText = name;
        shareText = p.share;
        extraText = p.extra;
        source = Logic.pocketSource(name);
        deleting = false;
        nameField.text = name;
        share.text = shareText;
        extra.text = extraText;
        sourceTiles.fill(Logic.sourceNames(name), source);
        message = "";
        update();
    }

    function focusName() {
        if (pocket == "") {
            nameField.requestFocus();
        }
    }

    function update() {
        var rows = Logic.transfer(pocket, deleting ? "0" : shareText, deleting ? "0" : extraText, source);
        fromName.text = Logic.T(source);
        toName.text = Logic.trimmed(nameText) == "" ? Logic.text("Neues Pocket", device.lang) : Logic.T(Logic.trimmed(nameText));
        netRow.show(rows[0]);
        extraRow.show(rows[1]);
    }

    function save() {
        finish(Logic.savePocket(pocket, nameText, shareText, extraText, source), Logic.trimmed(nameText));
    }

    function askDelete() {
        message = Logic.pocketInUse(pocket);
        if (message == "") {
            deleting = true;
            update();
            deleteDialog.body = Logic.text("Sein Anteil geht an {0} zurück.", device.lang).replace("{0}", Logic.T(source));
            deleteDialog.show();
        }
    }

    function finish(error, name) {
        if (error) {
            message = error;
        } else {
            result = name;
            changed();
        }
    }

    titleBar: TitleBar {
        title: page.pocket == "" ? Logic.text("Neues Pocket", device.lang) : Logic.text(page.pocket, device.lang)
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
            bottomPadding: ui.du(2)

            TextLabel {
                id: hint
                textStyle.fontSize: FontSize.Medium
                visible: text != ""
                multiline: true
                textStyle.color: Color.create(Logic.color("bad", device.dark))
            }
            TextField {
                textStyle.textAlign: device.rtl ? TextAlign.Right : TextAlign.Left
                id: nameField
                visible: page.own
                hintText: Logic.text("Name, z. B. Werkstatt", device.lang)
                maximumLength: 18
                textStyle.fontSize: FontSize.Large
                input {
                    submitKey: SubmitKey.Next
                    onSubmitted: share.requestFocus()
                }
                onTextChanging: {
                    page.nameText = text;
                    page.update();
                }
            }
            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
                Container {
                    layoutProperties: StackLayoutProperties { spaceQuota: 1 }
                    rightMargin: device.rtl ? 0 : ui.du(3)
                    leftMargin: device.rtl ? ui.du(3) : 0
                    SectionTitle { title: Logic.text("Prozent vom Netto", device.lang); topPadding: ui.du(2) }
                    TextField {
                        textStyle.textAlign: device.rtl ? TextAlign.Right : TextAlign.Left
                        id: share
                        hintText: Logic.text("z. B. 5", device.lang)
                        inputMode: TextFieldInputMode.NumbersAndPunctuation
                        textStyle.fontSize: FontSize.Large
                        input {
                            submitKey: SubmitKey.Next
                            onSubmitted: extra.requestFocus()
                        }
                        onTextChanging: {
                            page.shareText = text;
                            page.update();
                        }
                    }
                }
                Container {
                    layoutProperties: StackLayoutProperties { spaceQuota: 1 }
                    leftMargin: 0
                    rightMargin: 0
                    SectionTitle { title: Logic.text("Prozent der Extras (Bonus, Verkauf)", device.lang); topPadding: ui.du(2) }
                    TextField {
                        textStyle.textAlign: device.rtl ? TextAlign.Right : TextAlign.Left
                        id: extra
                        hintText: Logic.text("z. B. 0", device.lang)
                        inputMode: TextFieldInputMode.NumbersAndPunctuation
                        textStyle.fontSize: FontSize.Large
                        input.submitKey: SubmitKey.Done
                        onTextChanging: {
                            page.extraText = text;
                            page.update();
                        }
                    }
                }
            }
            SectionTitle { title: Logic.text("Verrechnen mit", device.lang); topPadding: ui.du(2) }
            TileGrid {
                id: sourceTiles
                compact: true
                columns: 4
                space: 27
                onPicked: {
                    page.source = value;
                    page.update();
                }
            }
            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                topMargin: ui.du(3)
                leftPadding: ui.du(2)
                rightPadding: ui.du(2)
                topPadding: ui.du(1.5)
                bottomPadding: ui.du(1.5)
                background: Color.create(Logic.color("tile", device.dark))
                Container {
                    horizontalAlignment: HorizontalAlignment.Fill
                    layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
                    Container { preferredWidth: ui.du(16) }
                    Container {
                        layoutProperties: StackLayoutProperties { spaceQuota: 1 }
                        Label { id: fromName; horizontalAlignment: HorizontalAlignment.Center; textStyle.fontSize: FontSize.Medium }
                    }
                    Container { preferredWidth: ui.du(12) }
                    Container {
                        layoutProperties: StackLayoutProperties { spaceQuota: 1 }
                        Label { id: toName; horizontalAlignment: HorizontalAlignment.Center; textStyle.fontSize: FontSize.Medium }
                    }
                }
                TransferRow { id: netRow }
                TransferRow { id: extraRow }
            }
            FlatButton {
                visible: page.own && page.pocket != ""
                topMargin: ui.du(2)
                text: Logic.text("Pocket löschen", device.lang)
                danger: true
                onClicked: page.askDelete()
            }
        }
    }

    attachedObjects: [
        SystemDialog {
            id: deleteDialog
            title: Logic.text("Pocket löschen", device.lang)
            confirmButton.label: Logic.text("Löschen", device.lang)
            cancelButton.label: Logic.text("Schließen", device.lang)
            onFinished: {
                page.deleting = false;
                if (value == SystemUiResult.ConfirmButtonSelection) {
                    page.finish(Logic.deletePocket(page.pocket, page.source), "");
                } else {
                    page.update();
                }
            }
        }
    ]
}
