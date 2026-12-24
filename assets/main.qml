import bb.cascades 1.3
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
        bookingsPage.refresh();
        backupPage.refresh();
    }

    // Saves the state after every change. Returns false if the phone did not accept the file.
    function store() {
        var ok = storage.save("private", "kakeibo.json", Logic.stateJson());
        refresh();
        return ok;
    }

    function openBooking(id, day) {
        bookPage.start(id, day);
        bookSheet.open();
    }

    onCreationCompleted: {
        start();
        Application.awake.connect(refresh);
        Application.fullscreen.connect(refresh);
    }

    Tab {
        title: "Übersicht"
        imageSource: "asset:///images/ic_home.png"
        StartPage {
            id: startPage
            onBook: root.openBooking(0, day)
            onEdit: root.openBooking(bookingId, 0)
        }
    }
    Tab {
        title: "Buchungen"
        imageSource: "asset:///images/ic_list.png"
        BookingsPage {
            id: bookingsPage
            onEdit: root.openBooking(bookingId, 0)
        }
    }
    Tab {
        title: "Sicherung"
        imageSource: "asset:///images/ic_backup.png"
        BackupPage {
            id: backupPage
            onImported: {
                if (!root.store()) {
                    backupPage.message = "Speichern ging nicht.";
                }
            }
        }
    }

    attachedObjects: [
        Sheet {
            id: bookSheet
            peekEnabled: false
            content: BookPage {
                id: bookPage
                onCancelled: bookSheet.close()
                onChanged: {
                    if (root.store()) {
                        bookSheet.close();
                    } else {
                        bookPage.message = "Speichern ging nicht.";
                    }
                }
            }
            onOpened: bookPage.focusAmount()
        }
    ]
}
