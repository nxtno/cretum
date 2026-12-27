// Cretum for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// Introduction in five short pages. Swipes turn them, on the screen and on the keyboard.
Page {
    id: page
    property int number: 0
    property bool setup: false      // closed to repeat the setup
    property alias heading: headingLabel.text
    property alias languagePanel: languages
    signal closed()
    signal chooseLang(string lang)

    function start() {
        setup = false;
        show(0);
    }

    function focusContent() {
        area.takeFocus();
    }

    function show(n) {
        var t = Logic.tour(n), i;
        number = n;
        heading = t.title;
        dots.text = t.dots;
        steps.removeAll();
        for (i = 0; i < t.steps.length; i++) {
            var step = stepDefinition.createObject();
            step.sign = t.steps[i][0];
            step.title = t.steps[i][1];
            step.detail = t.steps[i][2];
            steps.add(step);
        }
    }

    function turn(by) {
        var n = number + by;
        if (n >= Logic.TOUR_PAGES) {
            if (by > 0) {
                closed();
            }
        } else if (n >= 0) {
            show(n);
        }
    }

    titleBar: TitleBar {
        title: Logic.text("Einführung", device.lang)
        dismissAction: ActionItem {
            title: Logic.text("Schließen", device.lang)
            onTriggered: page.closed()
        }
        acceptAction: ActionItem {
            title: page.number == Logic.TOUR_PAGES - 1 ? Logic.text("Los geht’s", device.lang) : Logic.text("Weiter", device.lang)
            onTriggered: page.turn(1)
        }
    }

    Container {
        horizontalAlignment: HorizontalAlignment.Fill
        verticalAlignment: VerticalAlignment.Fill
        layout: DockLayout {}
        SwipeArea {
            id: area
            verticalAlignment: VerticalAlignment.Fill
            onSwiped: {
                if (step < 0 || page.number < Logic.TOUR_PAGES - 1) {   // a swipe never closes the page
                    page.turn(step);
                }
            }
            leftPadding: ui.du(3)
            rightPadding: ui.du(3)
            topPadding: ui.du(3)

            TextLabel {
                id: headingLabel
                multiline: true
                bottomMargin: ui.du(1)
                textStyle.fontSize: FontSize.XLarge
                textStyle.color: Color.create(Logic.color("ok", device.dark))
            }
            Container {
                id: steps
                horizontalAlignment: HorizontalAlignment.Fill
            }
            FlatButton {
                visible: page.number == 0
                topMargin: ui.du(3)
                text: Logic.text("Sprache", device.lang)
                onClicked: languages.show()
            }
            FlatButton {
                visible: page.number == 0
                topMargin: ui.du(2)
                text: Logic.text("Einrichtung wiederholen", device.lang)
                onClicked: {
                    page.setup = true;
                    page.closed();
                }
            }
        }
        Label {
            id: dots
            horizontalAlignment: HorizontalAlignment.Center
            verticalAlignment: VerticalAlignment.Bottom
            bottomMargin: ui.du(2)
            textStyle.fontSize: FontSize.Large
            textStyle.color: Color.create(Logic.color("ok", device.dark))
        }
    }

    attachedObjects: [
        ComponentDefinition {
            id: stepDefinition
            TourStep {}
        },
        LanguagePanel {
            id: languages
            onPicked: {
                page.chooseLang(lang);
                page.show(page.number);
            }
            onClosed: page.focusContent()
        }
    ]
}
