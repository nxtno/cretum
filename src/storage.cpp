// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
#include "storage.h"

#include <QtCore/QDir>
#include <QtCore/QFile>
#include <QtCore/QFileInfo>
#include <QtCore/QThreadPool>
#include <QtCore/QtConcurrentRun>

#include <errno.h>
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

// Some file systems of SD cards cannot do it at all, that is no failed backup.
static bool onDisk(QFile &file)
{
    return fsync(file.handle()) == 0 || errno == EINVAL || errno == ENOSYS || errno == ENOTSUP;
}

// An SD card may refuse to rename over a file that is there: the old one steps aside and comes back if it
// does not work either. Not for the app's own data, a crash in between would leave it without its file.
static bool replaceByHand(const QByteArray &from, const QByteArray &to)
{
    const QByteArray aside = to + ".old";
    ::unlink(aside.constData());
    if (::rename(to.constData(), aside.constData()) != 0) {
        return false;
    }
    if (::rename(from.constData(), to.constData()) != 0) {
        ::rename(aside.constData(), to.constData());
        return false;
    }
    ::unlink(aside.constData());
    return true;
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
    const bool written = file.write(data) == data.size() && file.flush() && onDisk(file);
    file.close();
    if (!written) {
        file.remove();
        return false;
    }
    const QByteArray from = QFile::encodeName(path + ".tmp"), to = QFile::encodeName(path);
    if (::rename(from.constData(), to.constData()) != 0 && (area != "sdcard" || !replaceByHand(from, to))) {
        file.remove();
        return false;
    }
    return true;
}

void Storage::saveLater(const QString &area, const QString &name, const QString &text)
{
    QtConcurrent::run(this, &Storage::saveNow, area, name, text);
}

// In another thread, one after the other because two backups of a day have the same name.
// The signal goes back through the event loop, QML only runs in the main thread.
void Storage::saveNow(const QString &area, const QString &name, const QString &text)
{
    QMutexLocker lock(&writing);
    // what is left of a backup that was cut off, when the card was pulled out or the app was stopped
    foreach (const QString &rest, list(area, "kakeibo-nativ-auto-*.json.tmp")) {
        remove(area, rest);
    }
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
