// Cretum for BlackBerry 10, made by nxtno. MIT license.
#include <bb/cascades/AbstractPane>
#include <bb/cascades/Application>
#include <bb/cascades/Label>
#include <bb/cascades/Page>
#include <bb/cascades/QmlDocument>
#include <QtDeclarative/QDeclarativeError>

#include "device.h"
#include "donut.h"
#include "reminder.h"
#include "storage.h"

using namespace bb::cascades;

// Shows why the QML did not load, instead of an app that closes at once.
static AbstractPane *errorPage(QmlDocument *document)
{
    QString text = "Die App konnte nicht starten.\n";
    foreach (const QDeclarativeError &error, document->errors()) {
        text += error.toString() + "\n";
    }
    return Page::create().content(Label::create(text).multiline(true));
}

Q_DECL_EXPORT int main(int argc, char **argv)
{
    Application app(argc, argv);
    // Fixed: QSettings stores the settings of the phone under these two names. The name people see is in bar-descriptor.xml.
    app.setOrganizationName("Kakeibo");
    app.setApplicationName("Kakeibo Nativ");
    Device device;
    Storage storage;
    Donut donut;
    Reminder reminder;

    QmlDocument *document = QmlDocument::create(reminder.isCard() ? "asset:///Card.qml" : "asset:///main.qml").parent(&app);
    document->documentContext()->setContextProperty("storage", &storage);
    document->documentContext()->setContextProperty("device", &device);
    document->documentContext()->setContextProperty("donut", &donut);
    document->documentContext()->setContextProperty("reminder", &reminder);

    AbstractPane *root = document->hasErrors() ? 0 : document->createRootObject<AbstractPane>();
    if (!root) {
        root = errorPage(document);
    }
    app.setScene(root);
    return Application::exec();
}
