import bb.cascades 1.3
import bb.system 1.2
import "logic.js" as Logic

TabbedPane {
    id: root
    showTabsOnActionBar: false

    // Reads the saved data. A damaged file is kept under another name, never overwritten.
    function start() {
        var text = storage.load("private", "kakeibo.json");
        if (!Logic.loadState(text)) {
            storage.save("private", "kakeibo-defekt.json", text);
        }
        refresh();
    }

    function refresh() {
        startPage.refresh();
        pocketsPage.refresh();
        sundayPage.refresh();
        bookingsPage.refresh();
        backupPage.refresh();
        cover.refresh();
    }

    // Saves the state after every change. Returns false if the phone did not accept the file.
    function store() {
        var ok = storage.save("private", "kakeibo.json", Logic.stateJson());
        refresh();
        return ok;
    }

    // Swipe to the page beside the current one, without going around at the ends.
    function moveTab(step) {
        var i = indexOf(activeTab) + step;
        if (i >= 0 && i < count()) {
            activeTab = at(i);
        }
    }

    // Keyboard swipes need a focused page. The focus is gone after every sheet.
    function focusContent() {
        if (activeTab && activeTab.content) {
            activeTab.content.focusContent();
        }
    }

    function openBooking(id, day) {
        bookPage.start(id, day);
        bookSheet.open();
    }

    // Backup at the end of the routine: one file per day, the newest 8 stay. The own prefix
    // keeps the automatic backups of the Android app in the same folder untouched.
    function finishRoutine() {
        var name = "kakeibo-nativ-auto-" + Logic.fileDate() + ".json", files, i;
        Logic.finishRoutine(routinePage.goalText, routinePage.vorsatzText, name);
        if (!store()) {
            toast.body = "Speichern ging nicht.";
        } else if (!storage.save("shared", name, Logic.stateJson())) {
            toast.body = "Routine erledigt, aber die Sicherung ging nicht.";
        } else {
            files = storage.list("shared", "kakeibo-nativ-auto-*.json");
            for (i = 0; i < files.length - 8; i++) {
                storage.remove("shared", files[i]);
            }
            toast.body = "Routine erledigt und gesichert.";
        }
        routineSheet.close();
        toast.show();
    }

    function change(sheet) {
        if (!store()) {
            toast.body = "Speichern ging nicht.";
            toast.show();
        } else if (sheet) {
            sheet.close();
        }
        routinePage.refresh();   // the routine may be open below the other sheets
    }

    onCreationCompleted: {
        start();
        Application.setCover(cover);
        Application.awake.connect(refresh);
        Application.fullscreen.connect(refresh);
        Application.fullscreen.connect(focusContent);
        Application.sceneChanged.connect(focusContent);   // before that a page cannot take the focus
    }

    onActivePaneTransitionEnded: focusContent()

    Tab {
        title: "Übersicht"
        imageSource: "asset:///images/ic_home.png"
        StartPage {
            id: startPage
            onSwiped: root.moveTab(step)
            onMenu: root.sidebarState = SidebarState.VisibleFull
            onBook: root.openBooking(0, day)
            onEdit: root.openBooking(bookingId, 0)
            onOpenSunday: root.activeTab = sundayTab
        }
    }
    Tab {
        title: "Pockets"
        imageSource: "asset:///images/ic_pockets.png"
        PocketsPage {
            id: pocketsPage
            onSwiped: root.moveTab(step)
        }
    }
    Tab {
        id: sundayTab
        title: "Sonntag"
        imageSource: "asset:///images/ic_sunday.png"
        SundayPage {
            id: sundayPage
            onSwiped: root.moveTab(step)
            onStartRoutine: {
                routinePage.start();
                routineSheet.open();
            }
            onOpenMonth: {
                monthPage.start(month);
                monthSheet.open();
            }
        }
    }
    Tab {
        title: "Buchungen"
        imageSource: "asset:///images/ic_list.png"
        BookingsPage {
            id: bookingsPage
            onSwiped: root.moveTab(step)
            onMenu: root.sidebarState = SidebarState.VisibleFull
            onEdit: root.openBooking(bookingId, 0)
        }
    }
    Tab {
        title: "Sicherung"
        imageSource: "asset:///images/ic_backup.png"
        BackupPage {
            id: backupPage
            onSwiped: root.moveTab(step)
            onImported: {
                if (!root.store()) {
                    backupPage.message = "Speichern ging nicht.";
                }
            }
        }
    }

    Tab {
        title: "Einstellungen"
        imageSource: "asset:///images/ic_settings.png"
        SettingsPage {
            id: settingsPage
            onSwiped: root.moveTab(step)
        }
    }

    attachedObjects: [
        Sheet {
            id: bookSheet
            peekEnabled: false
            onClosed: root.focusContent()
            content: BookPage {
                id: bookPage
                onCancelled: bookSheet.close()
                onChanged: root.change(bookSheet)
            }
            onOpened: bookPage.focusAmount()
        },
        Sheet {
            id: routineSheet
            peekEnabled: false
            onClosed: root.focusContent()
            content: RoutinePage {
                id: routinePage
                onCancelled: routineSheet.close()
                onChanged: root.change(null)
                onFinished: root.finishRoutine()
                onBookDay: root.openBooking(0, day)
                onEditIncome: {
                    incomePage.start(incomeId);
                    incomeSheet.open();
                }
            }
        },
        Sheet {
            id: incomeSheet
            peekEnabled: false
            content: IncomePage {
                id: incomePage
                onCancelled: incomeSheet.close()
                onChanged: root.change(incomeSheet)
            }
            onOpened: incomePage.focusAmount()
        },
        Sheet {
            id: monthSheet
            peekEnabled: false
            onClosed: root.focusContent()
            content: MonthPage {
                id: monthPage
                onCancelled: monthSheet.close()
                onChanged: root.change(monthSheet)
            }
        },
        Cover { id: cover },
        SystemToast { id: toast }
    ]
}
