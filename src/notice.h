#pragma once

#include <QtCore/QString>

// The message in the BlackBerry Hub. Used by the app and by the small program that runs on Sundays.
bool postNotice(const QString &title, const QString &body);
void removeNotice();
