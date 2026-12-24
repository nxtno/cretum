#include "storage.h"

#include <QtCore/QDir>
#include <QtCore/QFile>
#include <QtCore/QFileInfo>
#include <QtCore/QMutex>
#include <QtCore/QThreadPool>
#include <QtCore/QtConcurrentRun>

#include <stdio.h>
#include <unistd.h>

static const char *const CARD = "/accounts/1000/removable/sdcard";

static bool validName(const QString &name)
{
    return !name.isEmpty() && !name.contains('/') && !name.startsWith('.');
}

QString Storage::folder(const QString &area) const
{
    if (area == "shared") {
        return "/accounts/1000/shared/documents/Kakeibo-Kompass";
    }
    if (area == "sdcard") {
        return QString(CARD) + "/backup";
    }
    return QDir::homePath();
}

Storage::~Storage()
{
    QThreadPool::globalInstance()->waitForDone();   // a backup may still be on its way
}

bool Storage::ready(const QString &area) const
{
    if (area != "sdcard") {
        return true;
    }
    const QFileInfo card(CARD);
    return card.isDir() && card.isWritable();
}

// Writes to a temporary file first, so a crash never leaves a half-written file.
bool Storage::save(const QString &area, const QString &name, const QString &text)
{
    if (!validName(name) || !ready(area) || !QDir().mkpath(folder(area))) {
        return false;
    }
    const QString path = folder(area) + "/" + name;
    QFile file(path + ".tmp");
    if (!file.open(QIODevice::WriteOnly | QIODevice::Truncate)) {
        return false;
    }
    const QByteArray data = text.toUtf8();
    const bool written = file.write(data) == data.size() && file.flush() && fsync(file.handle()) == 0;
    file.close();
    if (!written) {
        file.remove();
        return false;
    }
    if (::rename(QFile::encodeName(path + ".tmp").constData(),
                 QFile::encodeName(path).constData()) != 0) {
        file.remove();
        return false;
    }
    return true;
}

void Storage::saveLater(const QString &area, const QString &name, const QString &text)
{
    QtConcurrent::run(this, &Storage::saveNow, area, name, text);
}

// In another thread, one after the other because two backups of a day have the same name. The signal goes back through the event loop, QML only runs in the main thread.
void Storage::saveNow(const QString &area, const QString &name, const QString &text)
{
    static QMutex mutex;
    QMutexLocker lock(&mutex);
    const bool ok = save(area, name, text);
    QMetaObject::invokeMethod(this, "saved", Qt::QueuedConnection,
                              Q_ARG(QString, area), Q_ARG(QString, name), Q_ARG(bool, ok));
}

QString Storage::load(const QString &area, const QString &name) const
{
    return validName(name) ? loadFile(folder(area) + "/" + name) : QString();
}

QString Storage::loadFile(const QString &path) const
{
    QFile file(path);
    if (!file.open(QIODevice::ReadOnly)) {
        return QString();
    }
    return QString::fromUtf8(file.readAll());
}

QStringList Storage::list(const QString &area, const QString &pattern) const
{
    return QDir(folder(area)).entryList(QStringList(pattern), QDir::Files, QDir::Name);
}

bool Storage::remove(const QString &area, const QString &name)
{
    return validName(name) && QFile::remove(folder(area) + "/" + name);
}
