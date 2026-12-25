// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
#pragma once

#include <QtCore/QString>

// The message in the BlackBerry Hub. Used by the app and by the small program that runs on Sundays.
bool postNotice(const QString &title, const QString &body);
void removeNotice();
