import bb.cascades 1.3
import "logic.js" as Logic

// "Go to date" as a black panel from the right edge, the counterpart of the system menu on the left.
// Finger: to the right = the panel follows and closes, up or down = other month. Same on the keyboard.
Dialog {
    id: dialog
    property int month: 0
    property int chosen: 0
    property bool future: false       // days after today can be picked too
    property real panelWidth: ui.du(58)
    property real screenWidth: ui.du(120)
    property real offset: 0           // 0 = open, panelWidth = outside the screen
    property bool pulled: false       // the finger pulls the panel in from the edge
    property bool leaving: false
    property int axis: 0              // 0 = undecided, 1 = sideways, 2 = up or down
    property real startX: 0
    property real startY: 0
    signal picked(int day)

    function prepare(day) {
        slide.stop();
        chosen = day;
        month = Logic.ymOf(day);
        leaving = false;
        axis = 0;
        place(panelWidth);
        fill();
    }

    function show(day) {
        prepare(day);
        pulled = false;
        open();
    }

    function fill() {
        var m = Logic.monthGrid(month, future), i, j, week, cell, d;
        monthLabel.text = m.title;
        later.active = m.later;
        for (i = 0; i < 6; i++) {
            week = weeks.at(i);
            for (j = 0; j < 7; j++) {
                cell = week.at(j);
                d = m.days[i * 7 + j];
                cell.key = d.key;
                cell.text = d.text;
                cell.open = d.open;
                cell.today = d.today;
                cell.chosen = d.key > 0 && d.key == chosen;
            }
        }
    }

    function turn(step) {
        var m = Logic.addMonths(month, step);
        if (future || m <= Logic.thisMonth()) {
            month = m;
            fill();
        }
    }

    function place(x) {
        offset = Math.max(0, Math.min(panelWidth, x));
        panel.translationX = offset;
        shade.opacity = 1 - offset / panelWidth;
    }

    function slideTo(x) {
        leaving = x > 0;
        offset = x;
        shade.opacity = leaving ? 0 : 1;
        slide.toX = x;
        slide.play();
    }

    function leave() {
        if (!leaving) {
            slideTo(panelWidth);
        }
    }

    function pick(day) {
        if (axis == 0 && !leaving) {   // not at the end of a swipe
            picked(day);
            leave();
        }
    }

    // The finger started at the edge of the page below and is now at x.
    function pull(x, day) {
        if (!pulled) {
            prepare(day);
            pulled = true;
            open();
        }
        place(x - (screenWidth - panelWidth));
    }

    // If the phone takes the touch away when the panel appears, the panel opens on its own.
    function release(cancelled) {
        if (pulled) {
            pulled = false;
            slideTo(cancelled || offset < panelWidth - ui.du(12) ? 0 : panelWidth);
        }
    }

    function follow(type, x, y) {
        var dx = x - startX, dy = y - startY;
        if (pulled || leaving) {
            return;
        }
        if (type == TouchType.Down) {
            startX = x;
            startY = y;
            axis = 0;
        } else if (type == TouchType.Move) {
            if (axis == 0 && Math.abs(dx) > ui.du(3) && Math.abs(dx) > Math.abs(dy)) {
                axis = 1;
            } else if (axis == 0 && Math.abs(dy) > ui.du(6)) {
                axis = 2;
                turn(dy < 0 ? 1 : -1);
            }
            if (axis == 1) {
                place(dx);
            }
        } else if (axis == 1) {
            slideTo(offset > ui.du(12) ? panelWidth : 0);
        }
    }

    // it would lie above the PIN lock
    onCreationCompleted: Application.thumbnail.connect(hide)

    function hide() {
        close();
    }

    onOpened: {
        area.requestFocus();   // keyboard swipes
        if (!pulled && !leaving) {
            slideTo(0);
        }
    }

    Container {
        id: area
        horizontalAlignment: HorizontalAlignment.Fill
        verticalAlignment: VerticalAlignment.Fill
        focusPolicy: FocusPolicy.KeyAndTouch
        focusAutoShow: FocusAutoShow.None
        layout: DockLayout {}
        onTouch: dialog.follow(event.touchType, event.windowX, event.windowY)
        eventHandlers: [
            TouchKeyboardHandler {
                onTouch: dialog.follow(event.touchType, event.screenX, event.screenY)
            }
        ]

        Container {
            id: shade
            horizontalAlignment: HorizontalAlignment.Fill
            verticalAlignment: VerticalAlignment.Fill
            background: Color.create(0, 0, 0, 0.6)
            opacity: 0
            gestureHandlers: TapHandler {
                onTapped: {
                    if (dialog.axis == 0) {
                        dialog.leave();
                    }
                }
            }
        }

        Container {
            id: panel
            horizontalAlignment: HorizontalAlignment.Right
            verticalAlignment: VerticalAlignment.Fill
            preferredWidth: dialog.panelWidth
            leftPadding: ui.du(1.5)
            rightPadding: ui.du(1.5)
            background: Color.create(Logic.color("panel", device.dark))
            layout: DockLayout {}
            attachedObjects: [
                ImplicitAnimationController {
                    propertyName: "translationX"
                    enabled: false       // the panel stays exactly at the finger
                },
                TranslateTransition {
                    id: slide
                    target: panel
                    duration: 250
                    onEnded: {
                        if (dialog.leaving) {
                            dialog.close();
                        }
                    }
                }
            ]

            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                verticalAlignment: VerticalAlignment.Center

                Container {
                    horizontalAlignment: HorizontalAlignment.Fill
                    layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
                    PanelLabel {
                        text: device.rtl ? ">" : "<"
                        preferredWidth: ui.du(10)
                        onTapped: dialog.turn(-1)
                    }
                    TextLabel {
                        id: monthLabel
                        verticalAlignment: VerticalAlignment.Center
                        layoutProperties: StackLayoutProperties { spaceQuota: 1 }
                        textStyle.textAlign: TextAlign.Center
                        textStyle.fontSize: FontSize.Large
                        textStyle.fontWeight: FontWeight.W500
                        textStyle.color: Color.create("#FFFFFF")
                    }
                    PanelLabel {
                        id: later
                        text: device.rtl ? "<" : ">"
                        preferredWidth: ui.du(10)
                        onTapped: dialog.turn(1)
                    }
                }
                Container {
                    horizontalAlignment: HorizontalAlignment.Fill
                    layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
                    PanelName { text: Logic.text("Mo", device.lang) }
                    PanelName { text: Logic.text("Di", device.lang) }
                    PanelName { text: Logic.text("Mi", device.lang) }
                    PanelName { text: Logic.text("Do", device.lang) }
                    PanelName { text: Logic.text("Fr", device.lang) }
                    PanelName { text: Logic.text("Sa", device.lang) }
                    PanelName { text: Logic.text("So", device.lang) }
                }
                Container {
                    id: weeks
                    horizontalAlignment: HorizontalAlignment.Fill
                    PanelWeek { onTapped: dialog.pick(key) }
                    PanelWeek { onTapped: dialog.pick(key) }
                    PanelWeek { onTapped: dialog.pick(key) }
                    PanelWeek { onTapped: dialog.pick(key) }
                    PanelWeek { onTapped: dialog.pick(key) }
                    PanelWeek { onTapped: dialog.pick(key) }
                }
                PanelLabel {
                    topMargin: ui.du(2)
                    horizontalAlignment: HorizontalAlignment.Fill
                    text: Logic.text("Heute", device.lang)
                    onTapped: dialog.pick(Logic.todayKey())
                }
            }
        }
    }
}
