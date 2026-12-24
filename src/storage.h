#ifndef STORAGE_H
#define STORAGE_H

#include <QtCore/QObject>
#include <QtCore/QString>
#include <QtCore/QStringList>

// File access for the QML pages. "private" is the app's own data folder,
// "shared" is documents/Kakeibo-Kompass, where the Android app keeps its backups.
class Storage : public QObject
{
    Q_OBJECT

public:
    explicit Storage(QObject *parent = 0) : QObject(parent) {}

    Q_INVOKABLE QString folder(const QString &area) const;
    Q_INVOKABLE bool save(const QString &area, const QString &name, const QString &text);
    Q_INVOKABLE QString load(const QString &area, const QString &name) const;
    Q_INVOKABLE bool remove(const QString &area, const QString &name);
    Q_INVOKABLE QStringList backups() const;
};

#endif
