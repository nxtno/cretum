// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
#ifndef STORAGE_H
#define STORAGE_H

#include <QtCore/QMutex>
#include <QtCore/QObject>
#include <QtCore/QString>
#include <QtCore/QStringList>

// File access for the QML pages. "private" is the app's own data folder,
// "shared" is documents/Kakeibo-Kompass, where the Android app keeps its backups,
// "sdcard" is the folder backup on the SD card.
class Storage : public QObject
{
    Q_OBJECT

public:
    explicit Storage(QObject *parent = 0) : QObject(parent) {}
    ~Storage();

    Q_INVOKABLE QString folder(const QString &area) const;
    Q_INVOKABLE bool save(const QString &area, const QString &name, const QString &text);
    // The same without waiting for it, the answer is the signal saved(). An SD card can be slow.
    Q_INVOKABLE void saveLater(const QString &area, const QString &name, const QString &text);
    // false for "sdcard" while no card is inserted
    Q_INVOKABLE bool ready(const QString &area) const;
    Q_INVOKABLE QString load(const QString &area, const QString &name) const;
    // Names in the area that match a pattern such as "kakeibo-*.json", sorted.
    Q_INVOKABLE QStringList list(const QString &area, const QString &pattern) const;
    Q_INVOKABLE bool remove(const QString &area, const QString &name);
    Q_INVOKABLE QString loadFile(const QString &path) const;

Q_SIGNALS:
    void saved(const QString &area, const QString &name, bool ok);

private:
    void saveNow(const QString &area, const QString &name, const QString &text);

    QMutex writing;
};

#endif
