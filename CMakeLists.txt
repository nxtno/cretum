# Kakeibo for BlackBerry 10, made by nxtno. MIT license.
cmake_minimum_required(VERSION 3.20)
project(kakeibo_nativ LANGUAGES CXX)

set(CMAKE_RUNTIME_OUTPUT_DIRECTORY "${CMAKE_BINARY_DIR}/arm/o.le-v7-g")

include(BB10Qt4)
qt4_wrap_cpp(MOC_SOURCES src/storage.h src/donut.h src/device.h src/reminder.h)
qt4_wrap_cpp(SUNDAY_MOC src/sunday.h)

add_executable(kakeibo src/main.cpp src/storage.cpp src/donut.cpp src/device.cpp src/reminder.cpp src/notice.cpp src/timer.cpp ${MOC_SOURCES})
target_include_directories(kakeibo PRIVATE src)
target_link_libraries(kakeibo PRIVATE
    bbcascades bbcascadespickers bbsystem bbplatform bb QtDeclarative QtScript QtSvg QtSql sqlite3 z
    QtXmlPatterns QtGui QtNetwork socket QtCore)

# posts the Sunday message while the app is closed
add_executable(sunday src/sunday.cpp src/notice.cpp src/timer.cpp ${SUNDAY_MOC})
target_include_directories(sunday PRIVATE src)
target_link_libraries(sunday PRIVATE bbsystem bbplatform bb QtDeclarative QtScript QtSvg QtSql sqlite3 z QtXmlPatterns QtGui QtNetwork socket QtCore)
