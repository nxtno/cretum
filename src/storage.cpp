#include "storage.h"

#include <QtCore/QDir>
#include <QtCore/QFile>

#include <stdio.h>
#include <unistd.h>

static bool validName(const QString &name)
{
    return !name.isEmpty() && !name.contains('/') && !name.startsWith('.');
}

QString Storage::folder(const QString &area) const
{
    if (area == "shared") {
        return "/accounts/1000/shared/documents/Kakeibo-Kompass";
    }
    return QDir::homePath();
}

// Writes to a temporary file first, so a crash never leaves a half-written file.
bool Storage::save(const QString &area, const QString &name, const QString &text)
{
    if (!validName(name) || !QDir().mkpath(folder(area))) {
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
    return ::rename(QFile::encodeName(path + ".tmp").constData(),
                    QFile::encodeName(path).constData()) == 0;
}

QString Storage::load(const QString &area, const QString &name) const
{
    QFile file(folder(area) + "/" + name);
    if (!validName(name) || !file.open(QIODevice::ReadOnly)) {
        return QString();
    }
    return QString::fromUtf8(file.readAll());
}

bool Storage::remove(const QString &area, const QString &name)
{
    return validName(name) && QFile::remove(folder(area) + "/" + name);
}

QStringList Storage::backups() const
{
    return QDir(folder("shared")).entryList(QStringList("*.json"), QDir::Files, QDir::Name);
}
