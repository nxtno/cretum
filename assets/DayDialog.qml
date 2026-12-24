import bb.cascades 1.3
import "logic.js" as Logic

// Question for a day without bookings, answered with two large tiles.
Dialog {
    id: dialog
    signal book()
    signal nothing()

    function ask(day, marked) {
        titleLabel.text = day;
        infoLabel.text = marked ? "Als „nichts ausgegeben“ markiert." : "An diesem Tag ist noch nichts gebucht.";
        nothingTile.title = marked ? "Markierung löschen" : "Nichts ausgegeben";
        nothingTile.value = marked ? "Tag ist wieder leer" : "Tag ist erledigt";
        open();
    }

    Container {
        horizontalAlignment: HorizontalAlignment.Fill
        verticalAlignment: VerticalAlignment.Fill
        background: Color.create(0, 0, 0, 0.6)
        layout: DockLayout {}

        Container {
            horizontalAlignment: HorizontalAlignment.Center
            verticalAlignment: VerticalAlignment.Center
            preferredWidth: ui.du(100)
            leftPadding: ui.du(2.5)
            rightPadding: ui.du(2.5)
            topPadding: ui.du(3)
            bottomPadding: ui.du(3)
            background: Color.create("#FAFAFA")

            Label {
                id: titleLabel
                leftMargin: ui.du(0.5)
                bottomMargin: 0
                textStyle.fontSize: FontSize.Large
                textStyle.fontWeight: FontWeight.W500
                textStyle.color: Color.create(Logic.COLORS[""])
            }
            Label {
                id: infoLabel
                leftMargin: ui.du(0.5)
                topMargin: 0
                textStyle.fontSize: FontSize.Small
                textStyle.color: Color.create(Logic.COLORS.muted)
            }
            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                topMargin: ui.du(2)
                layout: StackLayout { orientation: LayoutOrientation.LeftToRight }
                WeekTile {
                    title: "Buchen"
                    value: "Ausgabe nachtragen"
                    onTapped: {
                        dialog.close();
                        dialog.book();
                    }
                }
                WeekTile {
                    id: nothingTile
                    onTapped: {
                        dialog.close();
                        dialog.nothing();
                    }
                }
            }
            FlatButton {
                topMargin: ui.du(1)
                text: "Abbrechen"
                onClicked: dialog.close()
            }
        }
    }
}
